/**
 * Service to interact with Azure DevOps (ADO) REST API
 */
export class AdoService {
  constructor(orgUrl, pat, project) {
    this.orgUrl = orgUrl?.replace(/\/$/, ''); // Remove trailing slash
    this.pat = pat;
    this.project = project;
    this.apiVersion = '7.1';
  }

  getHeaders() {
    return {
      'Content-Type': 'application/json-patch+json',
      'Authorization': `Basic ${Buffer.from(`:${this.pat}`).toString('base64')}`
    };
  }

  /**
   * Creates a work item in ADO
   * @param {string} type - Epic, Feature, User Story, or Task
   * @param {string} title - Title of the work item
   * @param {string} description - Description/Body of the work item
   * @param {number} parentId - Optional ID of the parent work item to link to
   */
  async createWorkItem(type, title, description, parentId = null) {
    if (!this.orgUrl || !this.pat || !this.project) {
      throw new Error('ADO credentials or project not configured.');
    }

    const url = `${this.orgUrl}/${this.project}/_apis/wit/workitems/$${type}?api-version=${this.apiVersion}`;
    
    const patchDocument = [
      {
        op: 'add',
        path: '/fields/System.Title',
        value: title
      },
      {
        op: 'add',
        path: '/fields/System.Description',
        value: description || ''
      }
    ];

    if (parentId) {
      patchDocument.push({
        op: 'add',
        path: '/relations/-',
        value: {
          rel: 'System.LinkTypes.Hierarchy-Reverse',
          url: `${this.orgUrl}/${this.project}/_apis/wit/workItems/${parentId}`,
          attributes: {
            comment: 'Parent-child relationship created by Nexus'
          }
        }
      });
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(patchDocument)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`ADO API Error: ${response.status} - ${errorText}`);
    }

    return await response.json();
  }

  /**
   * Fetches active work items for the Kanban board
   */
  async getWorkItems() {
    if (!this.orgUrl || !this.pat || !this.project) {
      return { value: [] };
    }

    const url = `${this.orgUrl}/${this.project}/_apis/wit/wiql?api-version=${this.apiVersion}`;
    const query = { query: "Select [System.Id], [System.Title], [System.State] From WorkItems Where [System.State] <> 'Closed'" };

    const response = await fetch(url, {
      method: 'POST',
      headers: { ...this.getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(query)
    });

    if (!response.ok) return { value: [] };
    const data = await response.json();

    if (!data.workItems || data.workItems.length === 0) return { value: [] };

    const ids = data.workItems.map(wi => wi.id).join(',');
    const detailsUrl = `${this.orgUrl}/${this.project}/_apis/wit/workitems?ids=${ids}&api-version=${this.apiVersion}`;

    const detailsRes = await fetch(detailsUrl, {
      headers: { 'Authorization': this.getHeaders().Authorization }
    });

    return await detailsRes.json();
  }

  /**
   * Creates a full SAFe hierarchy (Epic -> Feature -> Story -> Task)
   * @param {Object} hierarchy - The hierarchy definition
   */
  async createHierarchy(hierarchy) {
    const results = {
      epic: null,
      features: [],
      stories: [],
      tasks: []
    };

    // 1. Create Epic
    if (hierarchy.epic) {
      results.epic = await this.createWorkItem('Epic', hierarchy.epic.title, hierarchy.epic.description);
      
      // 2. Create Features
      if (hierarchy.epic.features) {
        for (const feature of hierarchy.epic.features) {
          const createdFeature = await this.createWorkItem('Feature', feature.title, feature.description, results.epic.id);
          results.features.push(createdFeature);

          // 3. Create Stories
          if (feature.stories) {
            for (const story of feature.stories) {
              const createdStory = await this.createWorkItem('User Story', story.title, story.description, createdFeature.id);
              results.stories.push(createdStory);

              // 4. Create Tasks
              if (story.tasks) {
                for (const task of story.tasks) {
                  const createdTask = await this.createWorkItem('Task', task.title, task.description, createdStory.id);
                  results.tasks.push(createdTask);
                }
              }
            }
          }
        }
      }
    }

    return results;
  }
}
