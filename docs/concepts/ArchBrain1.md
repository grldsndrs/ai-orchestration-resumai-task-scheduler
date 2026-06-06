

# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md
---
Title: multi-agent-reference-architecture/docs/agent-registry/Agent-Registry.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md

Markdown Content:
_Last updated: 2025-05-15_

Agent Registry is the component that contains the information regarding available agents in the multi-agent system.

Depending on the architecture of the multi-agent system (monolithic or distributed), Agent Registries can be centralized, or distributed per agent or agent group.

The primary goal of an agent registry is to provide an information repository for the agents in the system to know how to communicate with one another. In most cases though, in an Orchestrator-based multi-agent architecture, the registry enables the Orchestrator Agent to query which agents are best to carry the immediate tasks at hand.

## Core Components

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md#core-components)Loading

flowchart TB
  subgraph Agent Registry
  register-->repository
  repository-->view
  repository-->monitor
  end

### Register Component (Discovery)

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md#register-component-discovery)
A register mechanism is necessary to input Agent information into the repository. There are several ways to implement this Register mechanism

#### Registry-Initiated Agent Register

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md#registry-initiated-agent-register)
In a scenario where the Agent is available, and has a way to get the Agent Information, the register mechanism can make a request to the target agent URL to get the Agent Information. In order to implement this mechanism, the register mechanism needs to know where and how to request the different Agent Info endpoints

Loading

flowchart LR
  subgraph Agent Registry
  register-->repository
  repository-->view
  repository-->monitor
  end
  register a1@==>AgentA("AgentA Info API")
  register b1@==>AgentB("AgentB Info API")
  a1@{ animate: true }
  b1@{ animate: true }

For a detailed sequence diagram of this process, see [Dynamic Agent Registry (Service Mesh for Agents) Diagram](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md#2-dynamic-agent-registry-service-mesh-for-agents)

#### Agent-Initiated Self Register

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md#agent-initiated-self-register)
Alternatively, the register mechanism can be an API endpoint, where the Agents can register "themselves" into the registry. In order to implement this mechanism, the register mechanism needs to provide an endpoint where the Agents can reach to provide their Agent Information.

Loading

flowchart LR
  subgraph Agent Registry
  register-->repository
  repository-->view
  repository-->monitor
  end
  AgentA("AgentA Info API") a1@==> register
  AgentB("AgentB Info API") b1@==> register
  a1@{ animate: true }
  b1@{ animate: true }

### Repository Component (Storage)

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md#repository-component-storage)
We need a storage mechanism that houses all the available Agent Information.

The actual storage can be flexible, but it's important to consider that the Agent Information needs to be easily listed, and it could potentially be queriable.

### View Component

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md#view-component)
The View Component lists all the available agents or in more advanced cases, provides filtering capabilities

Loading

flowchart LR
  subgraph Agent Registry
  register-->repository
  repository-->view
  repository-->monitor
  end
  OrchestratorAgent a1@==>|GET /agents| view
  view b1@-->|"{ agents: [...] }"| OrchestratorAgent("Orchestrator Agent")
  a1@{ animate: true }
  b1@{ animate: true }

### Monitor Component

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md#monitor-component)
In an enterprise scenario, it's important to ensure that the agents registered in the Agent Register are up and running, and that the Agent Information are up to date. So often it is necessary to have a monitoring mechanism to regularly call the registered agents for uptime and information

Loading

flowchart LR
  subgraph Agent Registry
  register-->repository
  repository-->view
  repository-->monitor
  end
  monitor a1@==>AgentA("AgentA Info API")
  monitor b1@==>AgentB("AgentB Info API")
  a1@{ animate: true }
  b1@{ animate: true }

## Data: Agent Information

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md#data-agent-information)
The information stored in the Agent Repository (so far referred in this documentation as "Agent Information") is used for two purposes:

*   For the maintainers/developers of the system (humans) to see the agents are available
*   For the Agents to determine what's the best agent(s) to interact with to complete the task

### For Human Consumption

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md#for-human-consumption)
In order to form a more robust Agent Catalog more information might be needed for categorization or classification (such as `tags` or `owners` in the metadata of the [ACP Agent Detail Spec](https://agentcommunicationprotocol.dev/core-concepts/agent-detail#schema-metadata)).

### For Agent Consumption

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md#for-agent-consumption)
At a very minimum, two pieces of information are needed to describe an agent:

*   `name`: the name of the agent that should convey an idea of the purpose of the agent. (For example, "TravelBookingAgent" is better than "Bob")
*   `description`: A detailed description of what the bot can do.

Additional information such as the expected input and output and communication mechanism are also helpful for the consuming agent to achieve effective communication

Furthermore, since the Agent Information is used by Agents to communicate with other Agents, additional information is needed to inform the consuming (i.e. Orchestorator) Agent **how** to communicate with the registered Agent. Such as `url` and `authentication` properties in the A2A Agent Card.

For more information on current standarizations of Agent Information from the community:

*   [A2A Agent Card Specification](https://google.github.io/A2A/specification/#55-agentcard-object-structure)
*   [ACP Agent Detail Specification](https://agentcommunicationprotocol.dev/core-concepts/agent-detail)

## Evaluation of Registering Agent

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md#evaluation-of-registering-agent)
In Enterprise Multi-Agent Scenarios, there needs to be processes and policies in-place to ensure that by adding agents to the registry will not degrade the system's behavior.

During the registration process, it's recommended to contain a validation step to evaluate the validity of the agent being registered.

See [the Dynamic Agent Registry (Service Mesh for Agents) Diagram](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md#2-dynamic-agent-registry-service-mesh-for-agents) for a detailed walkthrough.

## Additional Examples and Resources

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md#additional-examples-and-resources)
*   [Google's Public A2A Agent Registry](https://a2astore.co/)
*   [ACP Documentation on Agent Registry](https://agentcommunicationprotocol.dev/core-concepts/agent-discovery#registry-based-discovery)

* * *

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Agents-Communication.md
---
Title: multi-agent-reference-architecture/docs/agents-communication/Agents-Communication.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Agents-Communication.md

Markdown Content:
# multi-agent-reference-architecture/docs/agents-communication/Agents-Communication.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Agents-Communication.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fagents-communication%2FAgents-Communication.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fagents-communication%2FAgents-Communication.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Agents-Communication.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Agents-Communication.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Agents-Communication.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
        *         Agents-Communication.md  
        *         Message-Driven.md  
        *         Request-Based.md  

    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[agents-communication](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/agents-communication)

/
# Agents-Communication.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: fedeoliv](https://avatars.githubusercontent.com/u/5161098?v=4&size=40)](https://github.com/fedeoliv)[fedeoliv](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=fedeoliv)

[chore: request-driven renamed by request-based documentation](https://github.com/microsoft/multi-agent-reference-architecture/commit/8bdddf854fb6f12b4307c0e71dc98001acf7147a)

success

Jun 30, 2025

[8bdddf8](https://github.com/microsoft/multi-agent-reference-architecture/commit/8bdddf854fb6f12b4307c0e71dc98001acf7147a)·Jun 30, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/agents-communication/Agents-Communication.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/agents-communication/Agents-Communication.md)History

28 lines (21 loc) · 1.25 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[agents-communication](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/agents-communication)

/
# Agents-Communication.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

28 lines (21 loc) · 1.25 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/agents-communication/Agents-Communication.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Edit and raw actions

# Agents Communication

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Agents-Communication.md#agents-communication)

_Last updated: 2025-06-30_

This chapter introduces two foundational paradigms for agent interaction: request-based and message-driven communication. These models shape how agents coordinate, scale, and recover in distributed systems.

*   [Request-Based Communication](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md): Agents communicate by sending direct requests to one another—through synchronous or asynchronous interactions— offering predictability and simplicity, making it well-suited for tightly coupled or latency-sensitive scenarios.
*   [Message-Driven Communication](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md): Agents communicate asynchronously via a broker or event bus, exchanging commands, events, or responses. This promotes loose coupling, scalability, and resilience—especially in distributed or dynamic environments.

Many systems adopt **hybrid models**, combining request-based communication with asynchronous messaging to balance control, flexibility, and fault tolerance (e.g. agents emitting events to be consumed by external systems).

This chapter outlines the strengths, trade-offs, and design considerations of each approach to help you align communication strategies with your agents’ roles and system goals.

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md
---
Title: multi-agent-reference-architecture/docs/agents-communication/Message-Driven.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md

Markdown Content:
_Last updated: 2025-06-30_

In a message-driven model, agents interact asynchronously by exchanging discrete messages—such as commands, events, or responses—via a broker or event bus. This architecture promotes loose coupling, scalability, and resilience, especially in distributed environments.

* * *

## Orchestration

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#orchestration)
1.   The client initiates the multi-agent workflow by sending a request—or publishing a message to a broker or event hub—to the orchestrator.
2.   The orchestrator decomposes the request into subtasks and issues _command messages_ to appropriate specialized agents.
3.   Each specialized agent processes its command independently and publishes a response message, typically to a reply-to queue or topic indicated by the orchestrator. Responses include results or status, and often carry a correlation ID to link them to the original request. This asynchronous flow allows the orchestrator to aggregate and correlate responses from multiple agents efficiently.
4.   The orchestrator collects specialized agent responses, synthesizes the final output, and sends it to the client.

sequenceDiagram
    participant Client
    participant Orchestrator Agent
    participant Message Broker
    participant Agent A
    participant Agent B

    Client->>Orchestrator Agent: Original Request
    Orchestrator Agent->>Message Broker: Publish Command for Agent A
    Orchestrator Agent->>Message Broker: Publish Command for Agent B
    Agent A->>Message Broker: Publish Response for Agent A
    Agent B->>Message Broker: Publish Response for Agent B
    Message Broker->>Orchestrator Agent: Deliver Responses
    Orchestrator Agent->>Client: Send Final Answer

### Key Characteristics

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#key-characteristics)
*   **Asynchronous & Decoupled**: Client and orchestrator operate independently in time; message delivery is decoupled from direct request-response lifecycles.
*   **Scalability**: Message queues/brokers can act as a buffer to absorb sudden traffic spikes by temporarily holding messages until the consumer (orchestrator) is ready to process them, balance load, and support horizontal scaling across agents.
*   **Resiliency**: Built-in retries, dead-letter queues, and durable message storage provide resilience against transient network issues and agent failures, ensuring reliable delivery and fault tolerance.

### Tradeoffs

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#tradeoffs)
*   **Broker management overhead**: While brokers help smooth workload spikes, scaling to very high message volumes demands careful planning, provisioning, and ongoing management to maintain system performance and reliability.

*   **Fault Tolerance**: Partial results and error handling require protocol discipline. To handle this reliably, the system must:

    *   Define clear message contracts that specify how success, failure, and retries are communicated.
    *   Track correlation IDs and message state to know which tasks have completed and which have failed or are pending.
    *   Implement idempotent handlers, so retries don't cause duplicate processing or side effects.
    *   Use dead-letter queues or similar mechanisms to capture and inspect failed messages for debugging or reprocessing.
    *   Apply consistent error-handling strategies, such as retries, compensation actions, or fallback logic, to avoid data inconsistency.

*   **Latency**: While throughput can be high under ideal conditions, the asynchronous nature of message-driven systems makes it harder to guarantee low latency under certain conditions, such as:

    *   Queue delays: Messages may sit in a queue waiting to be picked up if agents are under-provisioned, busy, or scaling up. Even if the message is sent instantly, it may not be processed right away.
    *   Batch processing: Some systems intentionally process messages in batches to improve throughput or efficiency, but this adds wait time as messages are held until the batch fills or a timeout is reached.
    *   Retries and backoff: Failed messages may be retried with exponential backoff or delay intervals, extending overall processing time for those messages.
    *   Broker throughput limits: Brokers can become bottlenecks when handling large volumes, leading to increased end-to-end latency.
    *   Async dependencies: When multiple services rely on one another through messaging, delays can cascade across the system, compounding latency even if individual services are fast.

*   **Workflow Management Complexity**: Message-driven systems introduce architectural complexity in several key areas such as:

    *   **Message correlation**: Given a workflow is broken into asynchronous steps, the orchestrator must track which responses belong to which specialized agent using correlation IDs. Managing these IDs consistently across services adds cognitive and implementation overhead.
    *   **Idempotency**: To prevent unintended side effects from duplicate message delivery (which can happen in at-least-once delivery models), agents must ensure that processing the same message multiple times leads to the same result. This often requires state checks, deduplication logic, or idempotent storage operations.
    *   **Reprocessing and retries**: Supporting reprocessing—whether for recovery, auditing, or data correction—requires careful handling to avoid data corruption or logic errors. Agents must distinguish between new and replayed messages and handle them appropriately.

*   **Observability**: Achieving end-to-end visibility of logs, traces and metrics requires careful discipline across all agents:

    *   **Correlation IDs** must be consistently generated and propagated with each message so that actions across distributed services can be tied back to the same workflow or request.
    *   **Trace context propagation** is essential for distributed tracing tools (compliant to standardized formats such as OpenTelemetry) to stitch together spans from multiple services into a coherent timeline.
    *   **Observability tooling** must be integrated into all agents and message handlers, including retries, dead-letter handling, and asynchronous workflows.

*   **Messages ordering**: When the orchestrator dispatches tasks to multiple specialized agents, their responses may arrive in any order. Relying on arrival time to infer sequencing (e.g., "this agent's message came last") is unreliable and fragile. To ensure correctness when order matters, the system should rely on explicit sequencing strategies, such as:

    *   **Task dependency chains** (e.g. directed graph), where agents are triggered only after prior steps complete.
    *   **Sequence numbers or stage metadata** attached to messages for reordering incoming messages.
    *   **Per-agent or per-key partitioning** to preserve local order without blocking the entire workflow.

## Communication Patterns

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#communication-patterns)
### Parallel Fan-Out

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#parallel-fan-out)
The orchestrator fans out commands to multiple agents, then waits for all responses (within a timeout) before synthesizing the result.

Loading

graph LR

C(Client) -->|request| O(Orchestrator Agent)
O -->|command| A(Specialized Agent 1)
O -->|command| B(Specialized Agent N)
A -->|response| O
B -->|response| O
O -->|final answer| C

#### Key Characteristics

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#key-characteristics-1)
*   **High concurrency and parallelism**: Enables simultaneous execution of independent agent tasks, maximizing throughput for suitable workloads.
*   **Aggregated response handling**: The orchestrator collects and synthesizes results from multiple agents, supporting flexible aggregation logic (e.g., voting, merging, or best-effort completion).
*   **Loose coupling between agents**: Agents do not need to know about each other or coordinate directly, reducing interdependencies and simplifying agent logic.
*   **Flexible timeout and fallback strategies**: The orchestrator can define custom policies for how long to wait and what to do if some agents do not respond in time.

#### Tradeoffs

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#tradeoffs-1)
*   **Risk of partial or inconsistent results**: If some agents fail or are slow, the orchestrator may need to proceed with incomplete data, which can affect the quality or reliability of the final output.
*   **Increased orchestrator complexity**: Aggregating, correlating, and synthesizing multiple asynchronous responses requires careful design, especially as the number of agents grows.
*   **Potential for resource contention and downstream bottlenecks**: Large-scale fan-out can stress shared infrastructure or external dependencies, requiring proactive scaling and monitoring.
*   **No guarantee of response order**: The orchestrator must be robust to out-of-order arrivals and design aggregation logic accordingly.

> Typical use cases: data aggregation, consensus, distributed analysis.

### Chained Task Sequencing

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#chained-task-sequencing)
The orchestrator performs a sequence of commands, where the output of each step is used as input for the next. This enables tasks that require intermediate context, validation, or enrichment before the next operation.

sequenceDiagram
    participant Client
    participant Orchestrator
    participant Broker
    participant Agent1
    participant Agent2

    Client->>Orchestrator: Initiate request
    Orchestrator->>Broker: Send Command 1
    Broker->>Agent1: Deliver Command 1
    Agent1-->>Broker: Respond with Result 1
    Broker-->>Orchestrator: Deliver Result 1

    Orchestrator->>Broker: Send Command 2
    Broker->>Agent2: Deliver Command 2
    Agent2-->>Broker: Respond with Result 2
    Broker-->>Orchestrator: Deliver Result 2

    Orchestrator-->>Client: Return final answer

#### Key Characteristics

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#key-characteristics-2)
*   **Stepwise processing with data dependencies**: Each agent's output can be validated, transformed, or enriched before passing to the next step, supporting complex workflows.
*   **Deterministic execution order**: Tasks are performed in a strict sequence, ensuring that each step receives the required context from previous results.
*   **Fine-grained error handling and validation**: The orchestrator can inspect and handle errors or validation failures at each stage before proceeding.
*   **Supports conditional branching**: The orchestrator can make decisions at each step, enabling dynamic workflows based on intermediate results.

#### Tradeoffs

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#tradeoffs-2)
*   **Increased end-to-end latency**: Sequential execution means each step must wait for the previous one to complete, which can increase total processing time compared to parallel patterns.
*   **Potential bottlenecks at slowest step**: The slowest agent or operation determines the overall workflow speed, as each subsequent step must wait for the previous one to finish. This means that even if most agents are fast, a single slow or overloaded agent can delay the entire sequence. Bottlenecks can arise from resource constraints, external dependencies, or complex processing logic in any step. To mitigate this, monitor step-level performance, optimize the slowest stages, and consider parallelizing independent sub-steps where possible. Additionally, design for timeouts, retries, or fallback paths to prevent indefinite blocking if a step becomes unresponsive.
*   **Orchestrator complexity**: Managing state, error handling, and conditional logic across multiple steps increases orchestrator implementation complexity.
*   **Reduced fault isolation**: Failures in early steps can block the entire workflow, requiring robust error handling and compensation strategies.

> Typical use cases: multi-stage data processing, validation pipelines, enrichment chains, workflows with strict task dependencies.

## Recommendations

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#recommendations)
### Message Design

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#message-design)
*   **Use clear message contracts**: Define explicit schemas for commands, events, and responses to ensure consistency across agents.
*   **Include correlation IDs**: Always attach unique identifiers to track message flows across the distributed system.
*   **Design for idempotency**: Ensure that processing the same message multiple times produces the same result.
*   **Implement structured error reporting**: Use consistent error formats that include error codes, descriptions, and recovery suggestions.

### Broker and Infrastructure

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#broker-and-infrastructure)
*   **Choose the right broker**: Select message brokers based on your throughput, latency, and durability requirements (e.g. [Choose between Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)).
*   **Plan for scaling**: Design your broker topology to handle peak loads and implement auto-scaling where possible.
*   **Monitor broker health**: Track queue depths, processing rates, and error rates to identify bottlenecks early.
*   **Implement dead letter queues**: Configure mechanisms to capture and analyze failed messages for debugging and recovery.

### Agent Design

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#agent-design)
*   **Keep agents focused**: Design each agent around a single, well-defined responsibility to maintain loose coupling.
*   **Implement circuit breakers**: Protect against cascading failures by implementing circuit breaker patterns in agent communication.
*   **Use asynchronous processing**: Design agents to handle messages asynchronously to improve system responsiveness.
*   **Plan for graceful degradation**: Implement fallback mechanisms when dependent agents are unavailable.

### Orchestration Best Practices

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#orchestration-best-practices)
*   **Minimize orchestrator complexity**: Keep orchestration logic simple and push complex business logic into specialized agents.
*   **Implement timeout strategies**: Define appropriate timeout values for different types of operations and implement fallback behaviors.
*   **Use event sourcing when appropriate**: For complex workflows, consider event sourcing to maintain an audit trail and enable replay capabilities.
*   **Design for observability**: Implement comprehensive logging, metrics, and tracing to monitor system health and troubleshoot issues.

## References

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md#references)
*   [Choose between Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)
*   [A Distributed State of Mind: Event-Driven Multi-Agent Systems](https://www.confluent.io/blog/event-driven-multi-agent-systems)

* * *

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md
---
Title: multi-agent-reference-architecture/docs/agents-communication/Request-Based.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md

Markdown Content:
_Last updated: 2025-06-04_

In a request-based model, all interactions—between clients, orchestrators, and expert agents—are initiated by explicit requests. A central orchestrator receives the client's request, plans the workflow, and delegates tasks to specialized agents. Each agent processes its task independently and returns results to the orchestrator, which compiles and returns the final output.

* * *

## Non-Streaming vs Streaming Interactions

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#non-streaming-vs-streaming-interactions)
Most client-to-agent communication falls into two categories:

*   **Non-Streaming (Single-Response):** The client sends a request to the orchestrator that initiates the multi-agent workflow, and waits for a single, complete response—well suited for short-lived or atomic tasks where only the final result matters. 
    *   Advantages: Simplicity, straightforward error handling and easier observability.
    *   Limitations: Not ideal for long-running or incremental workloads; client is blocked until task completes.

*   **Streaming (Incremental Response):** Results or updates are sent incrementally during processing (e.g., via server-sent events, gRPC streaming, or websockets). This enables real-time progress feedback or delivery of large outputs as they are generated, common in LLM-driven use cases 
    *   Advantages: Immediate progress visibility, lower perceived latency for users, supports scalable delivery to multiple consumers.
    *   Limitations: More complex protocol handling, error management, and observability; potential network compatibility issues.

### Streaming recommendation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#streaming-recommendation)
In practice, for multi-agent architectures, it's most effective to only stream responses from the orchestrator agent to the end client—not between the orchestrator and internal expert agents due the following reasons:

*   **Workflow Control**: The orchestrator is responsible for the workflow's consistency and correctness. If expert agents stream content directly, the orchestrator cannot guarantee ordering, error handling, or workflow structure.
*   **Error Handling**: Streaming across multiple hops makes error recovery more complex—if an expert agent fails or returns incomplete data, the orchestrator must reconcile fragmented streams, resulting in fragile and error-prone logic.
*   **Increased Complexity**: Maintaining streaming protocols, session state, and message ordering across all agent-to-agent boundaries increases architectural complexity and operational risk.
*   **Observability & Traceability**: When multiple agents stream data independently, it becomes challenging to trace events, maintain version control, and audit workflows in a predictable sequence.
*   **Value vs. Effort**: Direct streaming between agents rarely delivers end-user value that justifies the development and maintenance overhead. The orchestrator is the only agent with enough context to assemble, filter, and sequence partial results before presenting them to users.

## Communication Patterns

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#communication-patterns)
### 1. Synchronous Request-Reply

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#1-synchronous-request-reply)
#### Non-streaming

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#non-streaming)Loading

sequenceDiagram
    participant Client
    participant Orchestrator Agent
    participant Specialized Agent

    Client->>Orchestrator Agent: Request
    activate Orchestrator Agent
    Note over Orchestrator Agent: Planning
    Orchestrator Agent->>Specialized Agent: Request
    activate Specialized Agent
    Specialized Agent-->>Orchestrator Agent: Response
    deactivate Specialized Agent
    Orchestrator Agent-->>Client: Response
    deactivate Orchestrator Agent

##### Key characteristics

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#key-characteristics)
*   **Direct Feedback**: Results or errors are delivered immediately in the same session.
*   **Straightforward observability**: Tracing and debugging form linear, easy-to-follow flows.
*   **Blocking operation**: The client waits for a response, pausing its workflow until the agent response completes.

##### Tradeoffs

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#tradeoffs)
*   **Temporal coupling**: Both client and agents must be available and responsive at the same time.
*   **Scalability**: Each request consumes resources until completion, constraining throughput under high concurrency.
*   **Latency Sensitivity**: Downstream slowness or outages have immediate upstream impact.
*   Availability Risk: Agent outages or delays directly affect the client.
*   **Challenges with long-running tasks**: Increased risk of timing out and overloading system resources.

#### Server-Streaming

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#server-streaming)Loading

sequenceDiagram
    participant Client
    participant Orchestrator Agent
    participant Specialized Agent(s)
    Client->>Orchestrator Agent: Initiate streaming request
    Note over Orchestrator Agent: Planning
    Orchestrator Agent->>Specialized Agent(s): Request
    activate Specialized Agent(s)
    Specialized Agent(s)-->>Orchestrator Agent: Response
    deactivate Specialized Agent(s)
    loop Stream
        Orchestrator Agent-->>Client: Partial response / update
    end
    Orchestrator Agent-->>Client: Completion signal

Common streaming connection patterns:

*   **Server-Sent Events (SSE)**: The orchestrator agent streams incremental updates to the client over a single HTTP connection using the `text/event-stream` format—well-suited for browsers and lightweight consumers.

*   **HTTP Chunked Responses**: The server delivers result fragments as they become available via HTTP chunked transfer encoding, keeping the connection open for the duration of the task.

##### Key Characteristics

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#key-characteristics-1)
*   **Non-blocking workflow**: The client submits a request to initiate a potentially long-running process and receives prompt acknowledgment (containing a unique task ID). The workflow executes independently, freeing the client from waiting for completion.

> While the overall pattern is asynchronous, the initial request is typically a synchronous HTTP exchange to obtain the reference/task ID.

*   **Deferred response via polling**: The client periodically polls a status endpoint (using the task ID) to check for task progress or retrieval of the final result.

*   **Temporal decoupling**: The client and orchestrator do not need to maintain a persistent connection or block on each other—the client can reconnect and resume polling as needed.

##### Tradeoffs

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#tradeoffs-1)
*   **Client/Transport Support**: Not all clients (e.g., legacy proxies, web clients) handle open or long-lived connections or all protocols (gRPC, SSE, etc.).
*   **Error Handling Complexity**: Client must handle mid-stream errors, partial or interrupted streams, and implement reconnection logic to continue receiving updates without data loss or duplication.
*   **Potential Networking Restrictions**: Firewalls, proxies, or load balancers may block or prematurely terminate long-lived HTTP connections; mobile or low-bandwidth networks can disrupt streams; TLS termination proxies might interfere with HTTPS streaming.

* * *

### 2. Asynchronous Request-Reply

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#2-asynchronous-request-reply)
#### Non-streaming

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#non-streaming-1)Loading

sequenceDiagram
    participant Client
    participant Orchestrator Agent

    Client->>Orchestrator Agent: Submit Request
    Orchestrator Agent-->>Client: Ack with Task ID

    Note over Orchestrator Agent: Workflow executes long-running task(s)

    loop Polling loop
        Client->>Orchestrator Agent: GET /status/{task_id}
        Orchestrator Agent-->>Client: Task pending/in progress
    end
    Client->>Orchestrator Agent: GET /status/{task_id}
    Orchestrator Agent-->>Client: Task completed + Result

##### Key Characteristics

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#key-characteristics-2)
*   **Non-blocking Interaction**: The client sends a request to trigger a long-running process and receives an immediate acknowledgment, usually containing a reference ID. The actual result is delivered later, allowing the client to continue without waiting.

> While the overall pattern is asynchronous, the initial request often involves a brief synchronous exchange to initiate processing and retrieve a task reference.

*   **Deferred Responses**: Results are delivered through asynchronous polling endpoint channel.

*   **Temporal Decoupling**: The client and orchestrator do not need to block while waiting for each other. However, polling requires the client to remain available or reconnect periodically.

##### Tradeoffs

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#tradeoffs-2)
*   **Increased Complexity**: Requires mechanisms for reliable delivery, idempotency (the ability of a given operation to always produce the same result), correlation IDs, and robust failure handling on both client and coordinator sides.

*   **Management Overhead**: Polling introduces additional load on the orchestrator and may result in inefficient resource usage if polling intervals aren't well-tuned.

*   **Eventual Consistency**: State about long-running tasks may briefly diverge between client expectations and orchestrator status, especially under failures or network partitions.

*   **Observability Challenges**: To accurately view workflow progress, distributed tracing and proper correlation of request/response cycles (e.g., using trace or context IDs) is essential.

*   **Duplicate/Out-of-Order Processing**: Clients may issue redundant requests or receive delayed/out-of-order responses, requiring deduplication and idempotency strategies.

*   **Delayed Feedback**: Clients must rely on repeated polling for updates rather than receiving instantaneous notifications—potentially increasing perceived latency.

> Message-driven alternatives (such as webhooks, message queues and brokers) will be covered in [Message-driven Communication](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Message-Driven.md).

#### Server-Streaming

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#server-streaming-1)
Similar to non-streaming approach, the client sends a request to trigger a long-running process and receives an immediate acknowledgment, usually containing a reference ID. The client then opens a special streaming connection referencing the Task ID to receive updates as the task progresses.

Streamed messages can include a TaskID or similar identifier to help the client associate updates with the correct ongoing request.

Loading

sequenceDiagram
    participant Client
    participant Orchestrator
    participant EventStream
    Client->>Orchestrator: Submit request (async)
    Orchestrator-->>Client: Ack (task ID)
    Note over Orchestrator: Asynchronous task + streaming output
    loop Stream updates
        Orchestrator-->>EventStream: Task ID, partial result
        Client-->>EventStream: Receives update
    end
    Orchestrator-->>EventStream: Task ID, final result
    Client-->>EventStream: Completion event

##### Key Characteristics

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#key-characteristics-3)
*   **Truly Decoupled Streaming**: Neither client nor agent is blocked; updates are pushed as they become available using HTTP-based streaming mechanisms such as Server-Sent Events (SSE) or chunked transfer encoding.
*   **High Scalability**: Well-suited for distributed, high-throughput systems—whether using lightweight server-push methods like SSE or message brokers.

##### Tradeoffs

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#tradeoffs-3)
*   **Higher Complexity**: Requires robust handling for message ordering, deduplication, replay, and idempotency across distributed systems.
*   **Potentially “Lost” Events**: Ensuring reliable delivery (e.g., at-least-once, at-most-once, exactly-once) demands careful design of brokers and consumers, especially with transient connections like SSE.
*   **Stream-to-Task Correlation**: All result messages must include correlation metadata such as `TaskID`, `RequestID`, or similar to allow downstream processing to track and associate updates correctly.

## Summary Table

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#summary-table)
| **Aspect** | **Synchronous (Non-Streaming)** | **Synchronous Streaming** | **Asynchronous (Non-Streaming)** | **Asynchronous Streaming** |
| --- | --- | --- | --- | --- |
| **Responsiveness** | Immediate, single response | Immediate start, incremental results | Deferred response | Deferred start, incremental/partial results |
| **Scalability** | Low (client blocking) | Low–Medium [1] | High[2] | Very High |
| **Complexity** | Low | Medium (connection mgmt, reconnections) | High (queues, retries, correlation) | Very High (ordering, replay, deduplication, idempotency) |
| **Best Fit** | Short tasks, APIs, low latency | Progress bars, live updates, partials | Batch jobs, background tasks, events | Long-running tasks with feedback, event workflows |
| **Failure Handling** | Simple | Medium (stream errors, reconnects) | Advanced (timeouts, retries, idempotency) | Complex (stream replay, correlation IDs, lost messages) |

* * *

[1] Partial results are flushed and transferred as they are produced. This means the server can free memory sooner, and the client can process each chunk without needing to buffer everything until the end.

[2] Enables time decoupling between the client and orchestrator. Leverages background jobs, improving scalability, fault tolerance, and supporting offline processing.

* * *

## Recommendations

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#recommendations)
*   **Start Simple**: Start with the simplest communication pattern that effectively serves your use case—typically synchronous or asynchronous request-reply without streaming. These approaches are easier to implement, debug, and observe, making them ideal during early development or when validating your core business logic.

*   **Adopt Streaming Incrementally**: Introduce streaming only when clearly justified—such as when delivering incremental results, providing real-time feedback, or handling large outputs that would otherwise block or degrade performance. Avoid starting with streaming unless it solves a proven bottleneck.

*   **Use Standards-Based Protocols**: Favor open and emerging protocols to future-proof your architecture and benefit from built-in security, governance, and interoperability.

> Examples include [Agent-to-Agent Protocol (A2A)](https://a2aprotocol.ai/), [Agent Network Protocol (ANP)](https://agent-network-protocol.com/), and [Agent Communication Protocol (ACP)](https://agentcommunicationprotocol.dev/introduction/welcome), which are particularly suited for structured request-based communication between agents.

*   **Prioritize observability for async and streaming**: Asynchronous and streaming systems introduce additional operational complexity. Invest early in tracing, correlation IDs, error handling, and monitoring tools to maintain visibility and quickly resolve issues.

*   **Iterate based on real feedback**: Let actual production signals and user experience guide your evolution from simple to more complex communication patterns. This iterative, feedback-driven approach helps avoid premature optimization and aligns well with agile development principles.

## References

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agents-communication/Request-Based.md#references)
*   [Asynchronous Request-Reply pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/async-request-reply)
*   [A Survey of Agent Interoperability Protocols: Model Context Protocol (MCP), Agent Communication Protocol (ACP), Agent-to-Agent Protocol (A2A), and Agent Network Protocol (ANP)](https://arxiv.org/html/2505.02279v1)

* * *

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/building-blocks/Building-Blocks.md
---
Title: multi-agent-reference-architecture/docs/building-blocks/Building-Blocks.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/building-blocks/Building-Blocks.md

Markdown Content:
# multi-agent-reference-architecture/docs/building-blocks/Building-Blocks.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/building-blocks/Building-Blocks.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fbuilding-blocks%2FBuilding-Blocks.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fbuilding-blocks%2FBuilding-Blocks.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/building-blocks/Building-Blocks.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/building-blocks/Building-Blocks.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/building-blocks/Building-Blocks.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
        *         Building-Blocks.md  

    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[building-blocks](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/building-blocks)

/
# Building-Blocks.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: howlowck](https://avatars.githubusercontent.com/u/338265?v=4&size=40)](https://github.com/howlowck)[howlowck](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=howlowck)

[renamed md component to .hbs (handlebars)](https://github.com/microsoft/multi-agent-reference-architecture/commit/ada2d15cc79565ba6f852b7476724394c742abd6)

success

Jun 17, 2025

[ada2d15](https://github.com/microsoft/multi-agent-reference-architecture/commit/ada2d15cc79565ba6f852b7476724394c742abd6)·Jun 17, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/building-blocks/Building-Blocks.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/building-blocks/Building-Blocks.md)History

70 lines (57 loc) · 3.06 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[building-blocks](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/building-blocks)

/
# Building-Blocks.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

70 lines (57 loc) · 3.06 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/building-blocks/Building-Blocks.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Outline

Edit and raw actions

# Building Blocks

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/building-blocks/Building-Blocks.md#building-blocks)

_Last updated: 2025-05-28_

## Core components

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/building-blocks/Building-Blocks.md#core-components)

Loading

stateDiagram
    Agents: Agents pool
    Orchestrator: Orchestrator <br/>Agent
    Registry: Specialized Agents<br> Registry
    Agent1: Specialized <br/>Agent 1
    AgentN: Specialized <br/>Agent N

    [*] --> Orchestrator
    direction LR
    Orchestrator --> Agents
    Orchestrator --> Registry
    Orchestrator --> Memory
    state Agents {
      Agent1
      AgentN
    }
    Agents --> Memory

*   `Orchestrator agent` acts as the central coordinator within the multi-agent workflow. It receives incoming requests—whether from users or external services—and formulates a high-level plan composed of individual tasks. These tasks are then delegated to appropriate specialized agents, each responsible for a specific function. Once the specialized agents complete their tasks and return their results, the orchestrator aggregates and synthesizes their outputs into a coherent final response.

> Although direct communication between specialized agents might seem convenient at first, it's recommended to route all communication through the orchestrator to maintain clarity and control. Avoid direct agent-to-agent messaging unless necessary; if agents are tightly coupled, group them into a single composite agent exposed to the orchestrator as one unit.

*   `Specialized agents` are domain-focused experts within the multi-agent system. Each one is responsible for a distinct area of expertise—for example, one agent might be responsible for finding flights, another for booking hotels, another for planning activities, and another for estimating the total cost. These agents can range in complexity: some may be simple wrappers around a language model, while others may coordinate their own sub-agents to complete more detailed tasks. For instance, a "Hotel Booking Agent" might internally manage sub-agents for comparing prices, checking availability, and reading reviews—working together to deliver the best lodging option.

> A specialized agent is not the same as a task or a tool. While an agent may use multiple tools or perform several steps to achieve a complex goal, it's a common mistake to treat tiny, granular tasks—like "call an API" or "parse a response"—as standalone agents. This creates unnecessary fragmentation and complexity. Instead, agents should be structured around meaningful, cohesive capabilities—not isolated tool calls.

*   `Agents registry` serves as a centralized data service and source of truth for managing all specialized agents available in the system for the orchestrator. It functions like a dynamic directory—cataloging each agent's identity, capabilities, operational status, version, and metadata tags. This registry enables efficient discovery and auditability.

> Additional reference of orchestration patterns: [Semantic Kernel: Multi-agent Orchestration](https://devblogs.microsoft.com/semantic-kernel/semantic-kernel-multi-agent-orchestration/)

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Agents-Orchestration.md
---
Title: multi-agent-reference-architecture/docs/context-engineering/Agents-Orchestration.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Agents-Orchestration.md

Markdown Content:
## Specialized Agents Context for Orchestration

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Agents-Orchestration.md#specialized-agents-context-for-orchestration)
_Last updated: 2025-07-07_

Effective orchestration requires the language model to be aware of available specialized agents, their capabilities, and how to invoke them. Below are common patterns for exposing this information, along with their key characteristics and tradeoffs.

## Context Injection Patterns

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Agents-Orchestration.md#context-injection-patterns)
### 1. Static Tools

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Agents-Orchestration.md#1-static-tools)
Pre-load the language model with a static number of tools representing the specialized agents, including their descriptions and capabilities.

Loading

flowchart LR
  A@{ shape: procs, label: "Specialized agent tool"}
  A -->|"Tool info<br/>[ID, description, capabilities]"| B[Language model]

**Key characteristics**

*   **Fast inference**: All specialized agents’ information is immediately available to the language model.
*   **Predictable**: The set of agents and their capabilities are fixed at runtime.
*   **Simplicity**: No need for dynamic lookups or external dependencies.

**Tradeoffs**

*   **Orchestration effectiveness**: Large number of specialized agent tools may affect the language model's ability to select the appropriate ones to solve the problem. For instance, the [OpenAI Function Calling Guide](https://platform.openai.com/docs/guides/function-calling?api-mode=chat) suggests between 10-20 tools per request.
*   **Scalability**: Large number of specialized agent tools may exceed model context limits.
*   Adding or removing agents requires a new orchestration agent deployment.

* * *

### 2. Vector Similarity Search over Static Tools

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Agents-Orchestration.md#2-vector-similarity-search-over-static-tools)
Store specialized agent tools information in an in-memory or external vector database. When orchestration is needed, perform a vector search using the user prompt to retrieve the most relevant agents.

Loading

sequenceDiagram
  box Data Preparation
    participant Tools as Specialized<br/> Agent Tools
    participant Database as Vector Store
  end
  box Agents orchestration
    participant Orchestration
    participant Model as Language Model
  end

  Tools ->> Database: Store tools info<br/>[ID, description, capabilities]
  Orchestration->>+Database: Vector search with user prompt
  Database-->>-Orchestration: Most relevant tools
  Orchestration->>Model: Tools
  note over Model: Reasoning

> Modern vector stores such as Azure AI Search offers additional features on top of traditional vector search to improve search relevance scores. For more info, see [semantic ranking](https://learn.microsoft.com/en-us/azure/search/semantic-search-overview).

**Key characteristics**

*   **Optimized context**: Only the most relevant specialized agents are considered as context for the language model, reducing AI costs and improving the language model's ability to efficiently select agents.
*   **Scalability**: Supports large numbers of specialized agent tools without overloading the language model context.

**Tradeoffs**

*   **Operational overhead**: Vector search requires an additional overhead of provisioning, scaling, updating and monitoring the database, selecting the Approximate Nearest Neighbor (ANN) algorithm, selecting embedding models and formats, as well as tuning data and queries for better precision and performance over time.
*   **Data retrieval mismatch**: Vector search introduces potential risks of _false positives_, retrieving irrelevant yet semantically close specialized agent tools in vector space (typically not harmful to the model’s reasoning in small numbers but increasing token usage), and _false negatives_, where relevant tools are missed due to content quality issues.

Optionally, a [semantic cache](https://learn.microsoft.com/en-us/azure/cosmos-db/gen-ai/semantic-cache) can use prior user prompts and their corresponding most relevant tools to address similar user prompts without the need of executing vector search queries on every request.

Loading

sequenceDiagram box Data Preparation
  participant Cache as Semantic Cache
    participant Tools as Specialized<br/> Agent Tools
    participant Database as Vector Store
  end
  box Agents orchestration
    participant Orchestration
    participant Model as Language Model
  end

  Tools ->> Database: Store tools info<br/>[ID, description, capabilities]
  Orchestration->>Cache: Retrieve most relevant tools<br/> based on similar user prompt
  alt High similarity score
    Cache-->>Orchestration: Return cached result
  else Low similarity score
    Orchestration->>+Database: Vector search with user prompt
    Database-->>-Orchestration: Most relevant tools
    Orchestration->>Cache: Store prompt and most relevant tools
  end
  Orchestration->>Model: Tools
  note over Model: Reasoning

**Key characteristics**

*   **Reduced Latency**: By utilizing cached data for similar user prompts, the need for executing vector search queries for every request is minimized, leading to faster response times.
*   **Cost Efficiency**: Avoids repeated database querying for similar prompts, reducing operational costs.

**Tradeoffs**

*   **Data consistency management**: Managing cache consistency can be challenging, as updates to the vector database may not immediately reflect in the cache. Using a time-to-live (TTL) for cached items helps to minimize this risk.
*   **Storage Overhead**: Maintaining a semantic cache requires additional storage resources, which can grow with the number of cached items. Using a time-to-live (TTL) for cached items helps avoid it growing to an enormous size.
*   **Potential for Staleness**: Cached results might become outdated if the underlying agent tools' information changes, leading to irrelevant or incorrect results.

* * *

## References

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Agents-Orchestration.md#references)
*   [Semantic Kernel Decisions: Context-based function selection](https://github.com/markwallace-microsoft/semantic-kernel/blob/main/docs/decisions/0072-context-based-function-selection.md)
*   [Semantic Kernel: Multi-agent Orchestration](https://devblogs.microsoft.com/semantic-kernel/semantic-kernel-multi-agent-orchestration/)
*   [Semantic ranking in Azure AI Search](https://learn.microsoft.com/en-us/azure/search/semantic-search-overview)
*   [Introduction to semantic cache](https://learn.microsoft.com/en-us/azure/cosmos-db/gen-ai/semantic-cache)

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Context-Engineering.md
---
Title: multi-agent-reference-architecture/docs/context-engineering/Context-Engineering.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Context-Engineering.md

Markdown Content:
# multi-agent-reference-architecture/docs/context-engineering/Context-Engineering.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Context-Engineering.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fcontext-engineering%2FContext-Engineering.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fcontext-engineering%2FContext-Engineering.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Context-Engineering.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Context-Engineering.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Context-Engineering.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
        *         Agents-Orchestration.md  
        *         Context-Engineering.md  
        *         Iteractive-Optimization-Loop.md  
        *         Tools.md  

    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[context-engineering](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/context-engineering)

/
# Context-Engineering.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: fedeoliv](https://avatars.githubusercontent.com/u/5161098?v=4&size=40)](https://github.com/fedeoliv)[fedeoliv](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=fedeoliv)

[docs: duplicated content removed](https://github.com/microsoft/multi-agent-reference-architecture/commit/83162e6489cd8589e347002fe81d8ba44ec6c6b2)

success

Jul 3, 2025

[83162e6](https://github.com/microsoft/multi-agent-reference-architecture/commit/83162e6489cd8589e347002fe81d8ba44ec6c6b2)·Jul 3, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/context-engineering/Context-Engineering.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/context-engineering/Context-Engineering.md)History

37 lines (27 loc) · 1.73 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[context-engineering](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/context-engineering)

/
# Context-Engineering.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

37 lines (27 loc) · 1.73 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/context-engineering/Context-Engineering.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Edit and raw actions

# Context Engineering

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Context-Engineering.md#context-engineering)

_Last updated: 2025-07-03_

In Generative AI, `context` is the information a language model uses to guide its outputs, such as instructions, memory, and external data. Context engineering is the practice of designing, preparing, and managing this information to shape model behavior and results.

Context engineering is especially critical in multi-agent systems, where multiple agents collaborate to solve complex tasks. In these environments, every improvement in context quality and data volume is amplified: even small gains from an agent can have a significant impact as the number of agents increases. Well-optimized context not only enhances individual agent effectiveness but also drives overall system efficiency and scalability.

Crafting and delivering the most relevant context to each agent is essential for achieving high-quality, efficient, and cost-effective results. This chapter introduces strategies for optimizing context, focusing on two main objectives:

*   **Minimizing irrelevant content:** Filter out outdated, redundant, or noisy information to reduce misleading results, token usage, costs, and latency.

*   **Maximizing usefulness for each agent:** Curate and structure context to prioritize relevant, actionable, and timely information—such as recent or high-confidence data, summaries, or dynamically adapted content—empowering agents to make better decisions.

> In some cases, further optimization can be achieved by delegating tasks to simpler or more efficient components instead of language models.

Effective context optimization improves response quality, reduces computational overhead, and enables scalable, collaborative multi-agent systems.

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Iteractive-Optimization-Loop.md
---
Title: multi-agent-reference-architecture/docs/context-engineering/Iteractive-Optimization-Loop.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Iteractive-Optimization-Loop.md

Markdown Content:
# multi-agent-reference-architecture/docs/context-engineering/Iteractive-Optimization-Loop.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Iteractive-Optimization-Loop.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fcontext-engineering%2FIteractive-Optimization-Loop.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fcontext-engineering%2FIteractive-Optimization-Loop.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Iteractive-Optimization-Loop.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Iteractive-Optimization-Loop.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Iteractive-Optimization-Loop.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
        *         Agents-Orchestration.md  
        *         Context-Engineering.md  
        *         Iteractive-Optimization-Loop.md  
        *         Tools.md  

    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[context-engineering](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/context-engineering)

/
# Iteractive-Optimization-Loop.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: fedeoliv](https://avatars.githubusercontent.com/u/5161098?v=4&size=40)](https://github.com/fedeoliv)[fedeoliv](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=fedeoliv)

[docs: context engineering intro and iterative optmization loop](https://github.com/microsoft/multi-agent-reference-architecture/commit/484b7f21e76c5fccc55bf6c41cb77161f308f657)

success

Jul 3, 2025

[484b7f2](https://github.com/microsoft/multi-agent-reference-architecture/commit/484b7f21e76c5fccc55bf6c41cb77161f308f657)·Jul 3, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/context-engineering/Iteractive-Optimization-Loop.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/context-engineering/Iteractive-Optimization-Loop.md)History

45 lines (35 loc) · 1.71 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[context-engineering](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/context-engineering)

/
# Iteractive-Optimization-Loop.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

45 lines (35 loc) · 1.71 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/context-engineering/Iteractive-Optimization-Loop.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Outline

Edit and raw actions

# The Iterative Optimization Loop

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Iteractive-Optimization-Loop.md#the-iterative-optimization-loop)

_Last updated: 2025-07-03_

Premature optimization can lead to unnecessary complexity and wasted effort. Instead, it's recommended to follow an iterative approach to context optimization:

1.   **Get it right:** Start with a simple, correct solution that meets the functional requirements.
2.   **Test it right:** Measure performance and cost using real data and scenarios.
3.   **Analyze:** Evaluate whether the results meet your requirements.
4.   **Optimize:** If not, make targeted improvements, prioritizing the changes that are likely to have the greatest impact.
5.   **Repeat:** Re-measure and continue the loop as needed.

This process ensures that optimizations are both necessary and effective.

Loading

flowchart LR
    A[Build <br>a working solution] --> B[Measure: accuracy, latency, cost, resources usage]
    B --> C{Requirements <br> met?}
    C -- Yes --> D[Continue: new features or adjustments]
    D --> B
    C -- No --> E[Optimize]
    E --> B

## Preventing optimization overload

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Iteractive-Optimization-Loop.md#preventing-optimization-overload)

Avoid attempting several optimizations at the same time. While it may seem efficient, making many changes at once can increase cognitive load, obscure the impact of individual improvements, and make troubleshooting more difficult.

Focusing on one or a few targeted optimizations at a time allows you to clearly measure their effects, reduces the risk of introducing new issues, and helps maintain a clear understanding of the system’s behavior. This disciplined, incremental approach not only streamlines the optimization process but also makes it easier to roll back changes if needed and ensures that each adjustment is truly beneficial.

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Tools.md
---
Title: multi-agent-reference-architecture/docs/context-engineering/Tools.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Tools.md

Markdown Content:
# multi-agent-reference-architecture/docs/context-engineering/Tools.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Tools.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fcontext-engineering%2FTools.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fcontext-engineering%2FTools.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Tools.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Tools.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Tools.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
        *         Agents-Orchestration.md  
        *         Context-Engineering.md  
        *         Iteractive-Optimization-Loop.md  
        *         Tools.md  

    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[context-engineering](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/context-engineering)

/
# Tools.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

![Image 1: fedeoliv](https://avatars.githubusercontent.com/u/5161098?v=4&size=40)![Image 2: Copilot](https://avatars.githubusercontent.com/in/946600?v=4&size=40)

[fedeoliv](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=fedeoliv)

and

[Copilot](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=Copilot)

[Update docs/context-engineering/Tools.md](https://github.com/microsoft/multi-agent-reference-architecture/commit/82eae748981734ca8ec131d3fd9f316291220cfe)

Open commit details success

Jul 14, 2025

[82eae74](https://github.com/microsoft/multi-agent-reference-architecture/commit/82eae748981734ca8ec131d3fd9f316291220cfe)·Jul 14, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/context-engineering/Tools.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/context-engineering/Tools.md)History

89 lines (71 loc) · 4.35 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[context-engineering](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/context-engineering)

/
# Tools.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

89 lines (71 loc) · 4.35 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/context-engineering/Tools.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Outline

Edit and raw actions

# Tools Context for Agents

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Tools.md#tools-context-for-agents)

_Last updated: 2025-07-14_

The ability to perform tasks and interact with external systems is what transforms language models from passive responders into active problem solvers. The design of those tools directly determines how effectively specialized agents can reason about them and coordinate their use in multi-agent workflows.

This section provides recommended practices for designing tools that are AI-friendly (descriptive and concise purposes and input/output formats), avoiding common pitfalls such as over-granularity or hidden side effects that can significantly influence reliable outcomes. These recommendations are crucial for both orchestrator agents and specialized agents.

## Recommended practices

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Tools.md#recommended-practices)

### 1. Handling Deterministic Logic

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Tools.md#1-handling-deterministic-logic)

Contextual data that is static or deterministic (i.e. doesn't rely on the user prompt), should be handled outside of language model interactions. For example:

*   **Preloading user data and preferences**: Ensures context consistency and eliminates redundant queries.
*   **Data validation, sorting, or filtering**: Simplifies downstream processing and ensures reliable data.
*   **Computing results for business rules or domain-specific calculations**: Optimizes execution by reducing repetitive reasoning within the language model.

> Data can be dynamically injected into the language model instructions, or injected in the tool(s) within the lifecycle of the request. 
> 
> 
> 
> Some model operations, such as OpenAI Chat Completions, offer a `metadata` field only used for conversation history storage, useful for evaluation and distillation (technique for training models with the outcomes of another model).

This approach provides the following benefits:

*   **Enhanced Performance**: By preloading static and dynamic data, agents avoid unnecessary computation during runtime, ensuring faster execution.
*   **Simplified Tool Design**: Tools become simpler and more focused on handling dynamic interactions.
*   **Operational Cost Reduction**: Minimizes resource usage by avoiding redundant operations.
*   **Scalability and Flexibility**: Both static and dynamic data can be efficiently managed across multiple agents or systems, enabling dynamic data updates without embedding them into language model interactions.

### 2. Balancing Tool Granularity and Responsibility

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Tools.md#2-balancing-tool-granularity-and-responsibility)

Developers tend to adopt the Single Responsibility Principle (SRP), a common practice in traditional software development, to design tools that perform one specific task. While this approach promotes clarity and reusability, it can introduce processing overhead for language models, including increased reasoning complexity, higher token consumption, and additional network latency due to multiple tool invocations.

On the other side of the spectrum, designing a single tool to handle multiple responsibilities can reduce overhead but often leads to decreased reusability, increased implementation complexity, and a higher risk of parameter mismatches or incorrect assumptions by the model.

### Recommendations

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Tools.md#recommendations)

*   **Group closely related responsibilities:** Combine tasks that are frequently used together or share similar input/output structures into a single tool to minimize overhead.
*   **Avoid excessive generalization:** Do not overload tools with unrelated responsibilities, as this can make them harder to maintain and use correctly.
*   **Optimize for model reasoning:** Consider how the language model selects and uses tools. Overly granular tools may increase reasoning steps, while overly broad or generic tools may confuse parameter mapping.
*   **Monitor usage patterns:** Analyze tool invocation logs to identify bottlenecks or frequent multi-tool workflows that could be streamlined.
*   **Iterate and test:** Continuously refine tool boundaries based on real-world usage and model performance, aiming for a balance between efficiency and clarity. The previous [Iterative Optimization Loop](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/context-engineering/Iteractive-Optimization-Loop.md) section offers a plan to do this in a structured way.

> The [Semantic Kernel: Make plugins AI-friendly](https://learn.microsoft.com/en-us/semantic-kernel/concepts/plugins/?pivots=programming-language-python#make-plugins-ai-friendly) documentation gives an agnostic view of recommendations to design clear and concise tool schemas for language models.

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Design-Options.md
---
Title: multi-agent-reference-architecture/docs/design-options/Design-Options.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Design-Options.md

Markdown Content:
# multi-agent-reference-architecture/docs/design-options/Design-Options.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Design-Options.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fdesign-options%2FDesign-Options.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fdesign-options%2FDesign-Options.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Design-Options.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Design-Options.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Design-Options.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
        *         Design-Options.md  
        *         Microservices.md  
        *         Modular-Monolith.md  

    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[design-options](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/design-options)

/
# Design-Options.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: howlowck](https://avatars.githubusercontent.com/u/338265?v=4&size=40)](https://github.com/howlowck)[howlowck](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=howlowck)

[renamed md component to .hbs (handlebars)](https://github.com/microsoft/multi-agent-reference-architecture/commit/ada2d15cc79565ba6f852b7476724394c742abd6)

success

Jun 17, 2025

[ada2d15](https://github.com/microsoft/multi-agent-reference-architecture/commit/ada2d15cc79565ba6f852b7476724394c742abd6)·Jun 17, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/design-options/Design-Options.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/design-options/Design-Options.md)History

24 lines (18 loc) · 1.09 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[design-options](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/design-options)

/
# Design-Options.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

24 lines (18 loc) · 1.09 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/design-options/Design-Options.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Edit and raw actions

# Multi-agent Design Options

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Design-Options.md#multi-agent-design-options)

_Last updated: 2025-05-15_

This chapter explores architectural strategies for building multi-agent systems. Here we break down two primary design approaches:

*   **Modular Monolith**: A standalone application where orchestrator and specialized agents are organized as well-defined modules. This approach emphasizes simplicity, shared memory, and low-latency communication.
*   **Microservices**: A distributed system where each agent (or group of agents) is encapsulated as a service. This model enables independent deployment, granular scalability and flexibility to use different tools, frameworks, or programming languages for each service.

Each approach has trade-offs in terms of performance, scalability, maintainability, team coordination, and operational complexity. This documentation explores those trade-offs and offers guidance to help you choose and implement the right architecture for your multi-agent system—based not only on technical goals, but also on your organization's structure and team dynamics.

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Microservices.md
---
Title: multi-agent-reference-architecture/docs/design-options/Microservices.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Microservices.md

Markdown Content:
## Agents as Microservices

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Microservices.md#agents-as-microservices)
_Last updated: 2025-05-16_

In the microservices design, each component—such as the orchestrator and every specialized agent—is encapsulated as an independent service running within its own process, potentially on separate machines or cloud services. These agents interact exclusively via well-defined APIs or messaging protocols. This distributed approach is a natural fit for complex multi-agent systems where the demands for scalability, maintainability, flexible technology stacks, and deployment autonomy outweigh the operational overhead of distributed systems.

## Key Characteristics

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Microservices.md#key-characteristics)
*   **Service Independence**: Each agent is developed, deployed, and scaled independently. Teams may choose distinct languages, frameworks, or even cloud platforms for each service.
*   **Technology Flexibility**: Microservices enable teams to choose the most appropriate technologies for each service, rather than being constrained to a single tech stack. This allows agents developed by different teams—or even entirely separate organizations—to interoperate seamlessly. The architecture enables rapid innovation and the integration of specialized solutions tailored to the specific needs of each service.
*   **Distributed Infrastructure**: Each service manages its own infrastructure resources (memory, storage, replicas), yet they collaborate through network communication (e.g. REST, gRPC, message queues).
*   **Decentralized Governance**: Policy enforcement, agent governance, and versioning are implemented via inter-service contracts and registration protocols rather than assumed by process boundaries alone.
*   **Observability across services**: Logs, traces, and metrics must be correlated across process and service boundaries for effective troubleshooting and monitoring.

## Trade-Offs

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Microservices.md#trade-offs)
### Advantages

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Microservices.md#advantages)
*   **Scalability & Resilience**: Each agent or workflow component can be scaled independently, reducing the impact of failures and enabling cost-efficient scaling tailored to each workload.
*   **Deployment Autonomy**: Teams can deploy updates to each agent without redeploying the entire system, enabling continuous delivery and faster iteration cycles.
*   **Bounded Contexts**: Agents encapsulate their own logic, state, and dependencies, reducing unintentional coupling and easing long-term codebase evolution.
*   **Technology Diversity**: Teams can explore and adopt a variety of tools, language and libraries for each agent—freeing teams from monolithic technology decisions.

### Disadvantages

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Microservices.md#disadvantages)
*   **Operational Overhead**: There is significant complexity in managing, monitoring, and securing distributed services (service discovery, API gateways, network policies, etc.).
*   **Increased Latency**: Inter-agent communication occurs over the network, introducing latency and potential failure modes compared to in-process calls from monolithic services.
*   **Consistency and State Sharing**: Sharing memory or context across agents is nontrivial and may require specialized infrastructure (e.g., distributed caches, messaging system, etc).
*   **Complex Governance & Security**: Security policies must be enforced at network and application levels; clear agent registration and health-check protocols must be established to avoid ambiguity and reduce attack surface.

## Layered Patterns Within Microservices

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Microservices.md#layered-patterns-within-microservices)
While orchestrator and specialized agents are physically separated into their own services, the **Onion (Layered) Architecture** can still be implemented _within each service_. This practice enforces internal discipline, clear separation of responsibilities, and maintainability:

*   **API Layer** — Exposes network endpoints (REST, gRPC, etc.) for agent operations.
*   **Service Layer** — Implements the agent's core business logic (task delegation, reasoning, workflow, etc.).
*   **AI Layer** — Connects to language models, RAG pipelines, or other AI infrastructure, abstracting external dependencies.
*   **Knowledge Layer** — Handles integration with vector databases, contextual knowledge stores, file systems, or external data sources.
*   **Persistence Layer** — Manages local or distributed storage, caching, and transaction boundaries as needed by the agent.
*   **Integration Layer** — Connects to external APIs, services, or third-party platforms as needed for agent tasks.

Within each service, these layers interact via internal contracts—mirroring the clean boundaries needed for future maintainability.

## When Is a Microservices Approach Best?

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Microservices.md#when-is-a-microservices-approach-best)
Many successful systems begin as modular monoliths and evolve by gradually extracting agents or the orchestrator into services as scale, team size, or business requirements change. This staged approach helps avoid costly over-engineering early on, while preserving the option to scale, diversify, and federate component ownership later.

Consider starting with microservices in the following situations:

*   For mature multi-agent systems operating at significant scale, or with non-uniform workload patterns requiring independent scaling or cost optimization.
*   In organizations with multiple teams, or those desiring to onboard/exchange third-party agents built in divergent technology stacks.
*   For scenarios where team autonomy, deployment velocity, and continuous evolution of individual agents or workflows are top priorities.
*   When strong, observable governance and authentication boundaries between agents are required (e.g., regulated or sensitive domains, or when hosting agents from external parties).

**Recommended practices:**

*   Design agents with explicit APIs and versioning from the start.
*   **Adopt service discovery and registration mechanisms** to identify which agents are available at runtime and to ensure orchestrator-to-agent compatibility.
*   **Enforce strict network boundaries:** Control agents communication from the networing perspective (e.g. specialized agents only communicating with the orchestrator, not directly with each other). This provides clear workflow governance, traceability, and better security.
*   **Implement robust observability:** Use distributed tracing standards (e.g., OpenTelemetry) and log correlation mechanisms to maintain visibility across the system.
*   **Plan for graceful failures** and fallback strategies, as network partitions, agent unavailability, and other distributed failure modes are inevitable.

* * *

## References

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Microservices.md#references)
*   [Microservices Guide](https://martinfowler.com/microservices/)
*   [Microservices Patterns](https://microservices.io/patterns/index.html)

* * *

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Modular-Monolith.md
---
Title: multi-agent-reference-architecture/docs/design-options/Modular-Monolith.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Modular-Monolith.md

Markdown Content:
## Agents as a Modular Monolith

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Modular-Monolith.md#agents-as-a-modular-monolith)
_Last updated: 2025-05-15_

In the modular monolith design, all components—the orchestrator and each specialized agent—reside within a single codebase and are deployed as one application. While they are logically decoupled as independent modules or libraries, physically these agents share a process space, a datastore, and often common infrastructure like caching and logging.

Loading

stateDiagram-v2
    App: Application
    Orchestrator: Orchestrator <br/>Agent
    Agent1: Specialized <br/>Agent 1
    AgentN: Specialized <br/>Agent N

    direction LR
    state App {
      Orchestrator --> Agent1
      Orchestrator --> AgentN
      note left of Orchestrator
        Specialized agents registry maps to internal modules/classes/objects
      end note
    }

## Key Characteristics

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Modular-Monolith.md#key-characteristics)
*   **Simplicity of Operation**: With a single codebase, deployment artifact, and process to manage, this architecture radically lowers operational complexity compared to distributed systems.
*   **Shared Infrastructure**: Agents can efficiently share memory, storage, logging, tracing, and context—enabling extremely low-latency communication patterns and reduced duplication of concerns.
*   **Unified Governance**: Policy enforcement (such as agent registration and AI safety controls) and versioning are inherently centralized, simplifying traceability and compliance.
*   **Ease of Observability**: Cross-module instrumentation and debugging are straightforward; correlation of traces and logs is seamless as everything runs together.

## Trade-Offs

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Modular-Monolith.md#trade-offs)
### Advantages

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Modular-Monolith.md#advantages)
*   **Rapid Iteration**: Teams can develop, test, and deploy updates quickly, as changes to any agent or the orchestrator are integrated together and can be validated as a cohesive whole.
*   **Lower Overhead**: No network-induced failure modes or communication latency between agents; debugging tools and traceability are easier to implement and use.
*   **Centralized Security**: Security controls such as authentication, authorization, and firewalling are easier to enforce in a centrally managed process.

### Disadvantages

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Modular-Monolith.md#disadvantages)
*   **Scalability Constraints**: The entire application must scale together. If one agent or workflow becomes a performance bottleneck, you cannot scale or optimize it independently. Memory or compute spikes from one agent can degrade service for all.
*   **Deployment Coupling**: Any change—no matter how minor—requires a full deployment cycle for the whole system. This can slow down delivery if multiple teams work in parallel or have divergent release cadences.
*   **Limited Technology Flexibility**: All agents must use the same language, framework, and underlying platforms; integrating agents built in other stacks (or by external teams) is challenging.
*   **Additional engineering discipline required**: Without strict code discipline, teams may inadvertently introduce dependencies between modules, increasing coupling and reducing long-term maintainability.

## Onion (Layered) Architecture Within a Modular Monolith

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Modular-Monolith.md#onion-layered-architecture-within-a-modular-monolith)
The **Onion Architecture** (also known as Layered Architecture) is a powerful structural pattern that can be applied _within the modular monolith_. While the monolith organizes code into independent business or domain modules (such as specialized agents or orchestrators), onion architecture further enforces **separation of technical concerns within each module** by defining clear, nested layers:

*   **Orchestration Layer** – Handles workflow and high-level coordination.
*   **Specialized Agent Layer** – Implements the core agent-specific business logic.
*   **AI Layer** – Interfaces with language models and related AI components, providing a unified API for all AI tasks.
*   **Knowledge Layer** – Interfaces with AI models, vector stores, files, web data, data analytics platforms, and more.
*   **Storage Layer** – Manages persistence, data retrieval, and caching.
*   **Integration Layer** – Connects the system to external APIs and services.

Each layer has **bounded responsibilities** and interacts through well-defined APIs, with strict rules: outer layers depend only on the inner ones, never the other way around.

## Modular Monolith as a Migration Path

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Modular-Monolith.md#modular-monolith-as-a-migration-path)
One of the strongest arguments for starting with a modular monolith is its role as a stepping stone to microservices. By building clear, well-factored module boundaries, explicit interfaces, and decoupled business logic, you make future extraction of agents (or even the orchestrator) into standalone services far simpler.

**Recommended practices for a future-proof monolith:**

*   **Encapsulate agent logic** in independent modules with well-defined interfaces.
*   **Avoid direct cross-module calls** beyond published interfaces, even inside a single codebase.
*   **Enforce dependency direction** (e.g., orchestrator knows about agents, not vice versa).
*   **Isolate state and configuration** per agent, simulating what a future service boundary would require.
*   **Log and trace** with per-agent identifiers to facilitate distributed tracing down the line.

This discipline makes your code stronger, easier to evolve, and prepares you for a future where modules might become services.

Teams that start with a modular monolith can later extract complex agents into separate microservices with minimal effort. This approach lets you adopt microservices only when your product's scale or your team's needs truly justify it.

## When Is a Modular Monolith Best?

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Modular-Monolith.md#when-is-a-modular-monolith-best)
*   Early to mid-stage multi-agent systems, or those unlikely to face massive horizontal scaling pressures.
*   Organizations with a single team, or closely collaborating teams, who can work efficiently inside a single codebase.
*   Use cases where low-latency coordination and shared state are essential, but team autonomy and independent deployments are not the top concerns.

* * *

## References

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/design-options/Modular-Monolith.md#references)
*   [Monolith First by Martin Fowler](https://martinfowler.com/bliki/MonolithFirst.html)
*   [Microservices for Greenfield?](https://samnewman.io/blog/2015/04/07/microservices-for-greenfield/)
*   [The Onion Architecture](https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/)

* * *

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md
---
Title: multi-agent-reference-architecture/docs/evaluation/Evaluation.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md

Markdown Content:
_Last updated: 2025-10-21_

While **[observability](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/observability/Observability.md)** provides the instrumentation to collect metrics and traces, evaluation analyzes that data to determine how well agents are performing against defined success criteria and business requirements.

## Multi-agent evaluation challenges

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#multi-agent-evaluation-challenges)
Multi-agent systems introduce evaluation complexities like:

*   **Path optimization**: Agents may reach correct solutions through inefficient routes, making it difficult to assess optimal performance
*   **Error propagation**: Upstream failures can cascade through agent interactions, obscuring the root cause of downstream issues
*   **Emergent behavior**: Collective agent interactions produce behaviors that cannot be predicted from individual agent analysis
*   **Non-deterministic outputs**: The same input may produce different valid responses, complicating traditional success metrics

## Evaluation types and methodologies

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#evaluation-types-and-methodologies)
### Code-based evaluation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#code-based-evaluation)
This approach uses deterministic and programmatic criteria (like unit testing) to validate system behavior, for example:

| Evaluation Type | Purpose | Example |
| --- | --- | --- |
| **API Response Validation** | Ensures endpoint responses match expected results. | A `POST /agent/start` call should return HTTP 200 and include `task_id`. |
| **Output Format Verification** | Validates structure and data types of responses. | An agent’s reply must include `action`, `result`, and `status` fields. |
| **Performance Benchmarking** | Measures response times and resource usage. | The agent must respond within 500ms under 100 requests per second. |
| **Security Compliance Checks** | Verifies adherence to security standards. | Ensure tokens aren’t logged and sensitive headers are encrypted. |

### LLM-as-a-judge evaluation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#llm-as-a-judge-evaluation)
Unlike code-based evaluation, which uses deterministic rules, this method leverages Large Language Models (LLMs) to assess the semantic, stylistic, and contextual quality of responses—dimensions that are difficult or impossible to capture with hard-coded assertions.

| Evaluation Aspect | Purpose | Example |
| --- | --- | --- |
| **Relevance Scoring** | Measures how well the response answers the input. | An agent asked to summarize an article should produce a coherent summary. |
| **Tone and Style Evaluation** | Assesses whether the response aligns with expected tone or voice. | A customer support agent should respond politely and professionally. |
| **Bias Detection** | Identifies implicit or explicit bias in output. | Flag responses that reinforce gender stereotypes or political bias. |
| **Hallucination Detection** | Flags statements that are factually incorrect. | Detect when an agent invents citations or misrepresents known facts. |

## Evaluation phases

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#evaluation-phases)
### Offline evaluation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#offline-evaluation)
Pre-deployment testing using curated datasets and controlled environments:

*   Benchmark dataset comparison with expected input/output pairs
*   Regression testing against historical performance baselines
*   Edge case validation using synthetic scenarios
*   Load testing for scalability assessment

> Maintain comprehensive test datasets that evolve with your system. Regular updates with new edge cases and failure examples ensure evaluation relevance.

### Online evaluation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#online-evaluation)
Production monitoring with real user interactions:

*   Real-time performance tracking
*   User satisfaction measurement
*   Anomaly detection and alerting
*   Continuous feedback collection

### Evaluation feedback loop

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#evaluation-feedback-loop)
Adopt an iterative loop that blends offline analysis, live monitoring, and data-driven refinement:

Loading

flowchart TD
    A[1.Offline Evaluation] -->  B[Deploy Agent Version]
    B --> C[2.Online Evaluation & Monitoring]
    C --> D[Collect Data & Examples]
    D --> E[3.Dataset Enrichment]
    E --> F[4.Iteration & Refinement]
    F --> A

    style A fill:#e1f5fe, color:#000000
    style C fill:#f3e5f5, color:#000000
    style E fill:#e8f5e8, color:#000000
    style F fill:#fff3e0, color:#000000

## Critical evaluation areas

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#critical-evaluation-areas)
### High-risk operations

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#high-risk-operations)
Systems that modify databases, trigger external actions, or handle sensitive data require enhanced evaluation rigor:

*   **Accuracy validation**: Verify correctness of all data modifications
*   **Authorization checks**: Ensure proper access control enforcement
*   **Audit trails**: Maintain comprehensive logs of all system changes
*   **Rollback testing**: Validate recovery mechanisms for failed operations

### Security and compliance

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#security-and-compliance)
*   **Access control**: Validate authentication and authorization between agents
*   **Data protection**: Test privacy preservation and data handling protocols
*   **Adversarial resilience**: Assess system behavior under attack scenarios
*   **Regulatory compliance**: Verify adherence to industry standards and regulations

> Don't select metrics simply because they're available in your toolbox. Choose evaluation strategies that align with your specific use case and business requirements.

## Evaluation strategies by system component

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#evaluation-strategies-by-system-component)
### Orchestrator agent evaluation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#orchestrator-agent-evaluation)
*   **Intent resolution**: Validate correct routing and task decomposition decisions
*   **Plan optimization**: Assess efficiency of generated execution plans
*   **Response synthesis**: Evaluate quality of final output aggregation
*   **Error handling**: Test recovery mechanisms when specialized agents fail

### Specialized agents evaluation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#specialized-agents-evaluation)
*   **Task completion**: Measure accuracy and completeness of domain-specific outputs
*   **Tool call**: [Validate correct function/tool calling and API interactions](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md)
*   **Response quality**: Assess output relevance, accuracy, and formatting
*   **Boundary handling**: Test behavior at capability limits and edge cases

### Registry evaluation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md#registry-evaluation)
*   **Discovery accuracy**: Verify correct agent selection for given capabilities
*   **Metadata integrity**: Validate agent descriptions and capability mappings
*   **Performance tracking**: Monitor agent availability and response times
*   **Version management**: Test compatibility across different agent versions

For reference:

*   [Agent Evaluation in 2025: Complete Guide](https://orq.ai/blog/agent-evaluation)
*   [AI Agent Observability and Evaluation](https://huggingface.co/learn/agents-course/bonus-unit2/what-is-agent-observability-and-evaluation)
*   [LLM Evaluation](https://langfuse.com/docs/scores/overview)
*   [Evaluating Multi-Agent Systems](https://arize.com/docs/phoenix/learn/evaluating-multi-agent-systems)

* * *

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md
---
Title: multi-agent-reference-architecture/docs/evaluation/ToolCall.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md

Markdown Content:
# multi-agent-reference-architecture/docs/evaluation/ToolCall.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fevaluation%2FToolCall.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fevaluation%2FToolCall.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
        *         Evaluation.md  
        *         ToolCall.md  

    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[evaluation](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/evaluation)

/
# ToolCall.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

![Image 1: Daiane Galvao](https://github.githubassets.com/images/gravatars/gravatar-user-420.png?size=40)![Image 2: Daiane Galvao](https://github.githubassets.com/images/gravatars/gravatar-user-420.png?size=40)

Daiane Galvao

and

Daiane Galvao

[fix(evaluation): apply linter adjustments](https://github.com/microsoft/multi-agent-reference-architecture/commit/8cefec8f81b724a7b74e72f52966f8c074dca2c5)

success

Oct 21, 2025

[8cefec8](https://github.com/microsoft/multi-agent-reference-architecture/commit/8cefec8f81b724a7b74e72f52966f8c074dca2c5)·Oct 21, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/evaluation/ToolCall.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/evaluation/ToolCall.md)History

99 lines (70 loc) · 3.78 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[evaluation](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/evaluation)

/
# ToolCall.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

99 lines (70 loc) · 3.78 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/evaluation/ToolCall.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Outline

Edit and raw actions

# Tool Call Evaluation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md#tool-call-evaluation)

_Last updated: 2025-10-21_

This document outlines the importance of evaluating tool usage. It defines the characteristics of successful tool invocations, and strategies to assess their correctness and alignment with intended behavior.

## Overview

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md#overview)

In agent-based architectures, **tool calls** represent the bridge between reasoning and action.

Evaluate this steps is essential for understanding how well the agent translates intent into action, whether it invokes the appropriate tool, and if the execution contributes meaningfully to solving the user's request.

## Core Aspects to Evaluate

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md#core-aspects-to-evaluate)

Tool call evaluation should consider multiple dimensions beyond traditional accuracy metrics:

### 1. **Correctness of Invocation**

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md#1-correctness-of-invocation)

*   Did the agent choose the expected tool/function/module?
*   Were the arguments valid, complete, and well-formed?
*   Was the call executed without runtime failure?

### 2. **Intent Alignment**

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md#2-intent-alignment)

*   Does the selected tool match the user's request or goal?
*   Could another tool have fulfilled the intent more effectively?
*   Does the call reflect appropriate use of system capabilities?

### 3. **Context Awareness**

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md#3-context-awareness)

*   Did the agent account for the conversation history or prior tool outputs?
*   Were dependencies between multi-step calls respected?

### 4. **Robustness and Fallibility**

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md#4-robustness-and-fallibility)

*   How does the agent behave when a tool is unavailable or fails?
*   Does it recover gracefully, retry, or escalate?

### 5. **Reasoning Traceability**

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md#5-reasoning-traceability)

*   Is the rationale behind the tool choice observable from logs or metadata?
*   Can the evaluation system distinguish between strategic use vs random invocation?

## Example Scenarios

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md#example-scenarios)

Tool call evaluation can be applied in various operational contexts:

*   **Simple invocation**: Agent correctly calls a REST API with the expected endpoint and parameters.
*   **Multi-turn planning**: Agent chooses a sequence of tools that contribute cumulatively to task resolution.
*   **Fallback detection**: Agent attempts a backup tool when the preferred one is unavailable.
*   **Hallucinated call prevention**: Agent avoids fabricating tools that were not part of the registered capabilities.
*   **Policy enforcement**: Certain tools may be restricted by role or context, evaluators can verify compliance.

## Methods and Tools

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md#methods-and-tools)

| Approach | Use Case |
| --- | --- |
| Static rules | Validate schema, tool name, required args |
| Golden dataset | Compare to labeled ground truth |
| Behavior heuristics | Infer consistency, fallback, retries |
| Semantic evaluation | LLM-based matching of tool intent vs input |
| Human review | For gray areas or disputed calls |

Frameworks like **Azure AI Evaluation**, and custom telemetry services can provide instrumentation, log export, and evaluation pipelines that support tool call introspection at scale.

## Best Practices

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/ToolCall.md#best-practices)

*   **Log consistently**: Include tool name, arguments, results, timestamps, and agent metadata. _(Always ensure sensitive or personally identifiable information (PII) is protected or redacted according to data governance policies)_.
*   **Decouple evaluation logic**: Allow swapping evaluation strategies without modifying agent logic.
*   **Define tool policies**: Make tool usage contracts explicit to simplify validation.
*   **Correlate with task completion**: Understand how tool behavior affects broader goals.

For reference:

*   [ToolCallAccuracyEvaluator (Microsoft / .NET)](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.ai.evaluation.quality.toolcallaccuracyevaluator?view=net-9.0-pp)
*   [Agent evaluators](https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/evaluation-evaluators/agent-evaluators)

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/DevOps-And-DataOps-On-Agents-Lifecycle.md
---
Title: multi-agent-reference-architecture/docs/governance/DevOps-And-DataOps-On-Agents-Lifecycle.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/DevOps-And-DataOps-On-Agents-Lifecycle.md

Markdown Content:
*   
    *   
AI CODE CREATION

        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS

        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY

        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE

        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
    *   
BY COMPANY SIZE

        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE

        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY

        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
    *   
EXPLORE BY TOPIC

        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE

        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES

        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
    *   
COMMUNITY

        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS

        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES

        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
    *   
ENTERPRISE SOLUTIONS

        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS

        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

## Provide feedback

We read every piece of feedback, and take your input very seriously.

Include my email address so I can be contacted 

## Saved searches

## Use saved searches to filter your results more quickly

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fgovernance%2FDevOps-And-DataOps-On-Agents-Lifecycle.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Experimentation-To-Productization.md
---
Title: multi-agent-reference-architecture/docs/governance/Experimentation-To-Productization.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Experimentation-To-Productization.md

Markdown Content:
_Last updated: 2025-05-29_

This document outlines the process of transitioning an agent from experimentation to production. It defines the key steps required to ensure that an agent is reliable, performant, secure, and observable in real-world deployments.

## Overview

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Experimentation-To-Productization.md#overview)
Agents are typically developed and tested in controlled environments during the experimentation phase. At this stage, the focus is on solving a particular problem, designing the agent's logic, and iterating over data preparation, prompt strategies, and configuration parameters.

Experimentation often begins with a Data Science team, using tools such as Jupyter Notebooks or SaaS platforms like [Azure AI Foundry Playground](https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/concept-playgrounds). The goal is to identify the most effective orchestration or configuration strategy aligned with business objectives. Evaluation data and test suites are also created to assess performance.

Once results are satisfactory, the Software Engineering team takes over to productize the agent using enterprise-level tools and patterns. This includes refactoring the agent if necessary, ensuring compatibility with frameworks, and aligning with organizational standards.

## Flow Diagram

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Experimentation-To-Productization.md#flow-diagram)Loading

flowchart TD
    A[Experimentation Phase] --> B[Agent Logic Design]
    B --> C[Evaluation Dataset Creation]
    C --> D[Prompt & Configuration Tuning]
    D --> E[Performance & Behavior Validation]
    E --> F{Satisfactory Results?}
    F -- No --> B
    F -- Yes --> G[Handoff to Engineering]
    G --> H[Integration with Framework & Patterns]
    H --> I[Production Testing & Optimization]
    I --> J[Hardening: Security & Observability]
    J --> K[Deployment to Production]

## Key Stages

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Experimentation-To-Productization.md#key-stages)
1.   **Testing**

    *   Conduct unit, integration, and end-to-end tests.
    *   Prioritize real-world scenarios through automated pipelines.
    *   Leverage test suites created during experimentation.
    *   **Ensure deterministic tests for routing and decision-making logic** in multi-agent systems, enabling predictable outcomes and traceability during orchestration.
    *   Use synthetic inputs and golden outputs to validate routing logic over time.

2.   **Documentation**

    *   Provide API references, usage guides, and examples.
    *   Include onboarding instructions for integration teams.
    *   Ensure reproducibility of the configuration and behavior.

3.   **Performance Optimization**

    *   Profile the agent to identify performance bottlenecks.
    *   Optimize latency-critical paths and consider parallelism.
    *   Validate load characteristics using stress tests.

4.   **Security**

    *   Enforce secure data handling and access controls.
    *   Apply encryption in transit and at rest.
    *   Use RBAC and policy-based execution controls.

Refer to the [Security Guide](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md) for more details.

5.   **Monitoring and Observability**

    *   Instrument agents with logging, metrics, and tracing.
    *   Capture operational health and user interactions.
    *   Integrate with enterprise observability platforms.

Refer to the [Observability on Agents](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/observability/Observability.md) guide for more details.

## Deterministic Routing Validation Example

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Experimentation-To-Productization.md#deterministic-routing-validation-example)Loading

sequenceDiagram
    participant TestSuite
    participant Router
    participant AgentA
    participant AgentB

    TestSuite->>Router: Input: "Generate contract summary"
    Router-->>AgentA: Routed (based on classification rules)
    Note right of Router: Expect deterministic match to AgentA

    TestSuite->>Router: Input: "What is the weather today?"
    Router-->>AgentB: Routed (fallback to general LLM)
    Note right of Router: Confirm fallback logic executed

## Integration with DevOps and DataOps

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Experimentation-To-Productization.md#integration-with-devops-and-dataops)
As with any production-grade system, agents should be subject to continuous validation and improvement. See the [DevOps and DataOps on Agents Lifecycle](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/docs/governance/DevOps-and-DataOps-on-agents-lifecycle.md) guide for CI/CD integration strategies, data drift monitoring, and ongoing model evaluation pipelines.

This includes automated retraining triggers, performance benchmarking, and model governance integration.

## Common Pitfalls to Avoid

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Experimentation-To-Productization.md#common-pitfalls-to-avoid)
*   Lack of reproducibility from experimentation to production.
*   Overfitting to sandbox or evaluation data.
*   Insufficient governance checkpoints (e.g., security assessments, RAI reviews).
*   Poor observability and incident response readiness.

## Governance and Testing Recommendations

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Experimentation-To-Productization.md#governance-and-testing-recommendations)
*   Define clear **gates**: including Responsible AI reviews, security audits, and performance benchmarks.
*   Apply advanced testing strategies: chaos testing, synthetic queries, and eval frameworks with regression baselines.

## Conclusion

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Experimentation-To-Productization.md#conclusion)
By following these structured steps, developers and teams can confidently transition agents from prototype to production in a secure, observable, and scalable way. This structured process reduces risk, improves maintainability, and enables faster time-to-market.

As organizational maturity increases, these transitions become more streamlined and automated—empowering continuous innovation and unlocking the full potential of agent-based systems in real-world deployments.

* * *

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Governance.md
---
Title: multi-agent-reference-architecture/docs/governance/Governance.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Governance.md

Markdown Content:
_Last updated: 2025-05-13_

One of the key aspects of adopting any new technology in an enterprise environment is governance. This becomes even more critical with the adoption of Generative AI (GenAI). While GenAI represents a powerful and transformative technology, its value does not emerge in isolation. On its own, it is just a sophisticated engine — without access to high-quality, governed data, its potential remains untapped.

This becomes especially evident when comparing deterministic systems to AI-driven solutions. Traditional (deterministic) applications are rule-based, predictable, and typically operate within predefined inputs and outputs. Their governance often revolves around access control, compliance, and auditability of code and workflows. However, multi-agent systems powered by GenAI introduce additional governance concerns:

*   Data provenance and usage policies: AI agents must access data responsibly and in alignment with enterprise policies.

*   Output accountability: As agents act autonomously or semi-autonomously, ensuring traceability and responsibility for generated outputs is essential.

*   Operational boundaries: It’s critical to define the scope of what agents are allowed to do, particularly in dynamic orchestration settings.

*   Model oversight: The lifecycle of the models used (training, fine-tuning, evaluation) must be managed under clear governance to avoid misuse or drift.

Without strong governance in place, organizations risk uncontrolled automation, data exposure, hallucinated outputs, and non-compliance with regulations. Establishing a governance framework early ensures responsible innovation, maintains trust, and paves the way for enterprise-scale adoption of GenAI and multi-agent architectures.

## How to overcome the governance challenges

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Governance.md#how-to-overcome-the-governance-challenges)
To govern GenAI-powered multi-agent systems effectively, enterprises must establish a clear and actionable Responsible AI (RAI) framework. A governance plan should not only align with ethical and regulatory standards but also enable scalable innovation without compromising security, compliance, or trust.

One strong reference is the [Microsoft Responsible AI Standard (v2)](https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/final/en-us/microsoft-brand/documents/Microsoft-Responsible-AI-Standard-General-Requirements.pdf?culture=en-us&country=us), which outlines foundational practices to ensure that AI systems are built responsibly. Building on these principles, organizations can create a governance roadmap as follows:

[![Image 1: Steps to Address Governance](https://github.com/microsoft/multi-agent-reference-architecture/raw/main/docs/governance/img/steps-address-governance-challenges.png)](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/img/steps-address-governance-challenges.png)

### Define Responsible AI Policies and Accountability Structures

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Governance.md#define-responsible-ai-policies-and-accountability-structures)
*   Adopt RAI principles such as fairness, reliability, privacy, inclusiveness, transparency, and accountability.

*   Establish a cross-functional governance committee with representation from legal, compliance, IT, security, and AI teams.

*   Define clear roles and responsibilities for model development, approval, deployment, and monitoring.

### Implement Guardrails Across the AI Lifecycle

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Governance.md#implement-guardrails-across-the-ai-lifecycle)
*   Use tools like [Azure AI Content Safety](https://learn.microsoft.com/en-us/azure/ai-services/content-safety/overview) and [Prompt Shields](https://learn.microsoft.com/en-us/azure/ai-services/content-safety/concepts/jailbreak-detection) to detect and filter unsafe or policy-violating outputs.

*   Monitor for model drift, prompt injection, or malicious orchestration in multi-agent systems using telemetry and evaluation pipelines.

*   Ensure auditability of agent actions via structured logging, versioning, and traceable decision trees, check [Observability section](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/observability/Observability.md).

### Govern Data Access and Use

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Governance.md#govern-data-access-and-use)
*   Classify data according to sensitivity and restrict agent access based on data governance policies.

*   Apply role-based access control (RBAC) and monitor for unauthorized data usage.

*   Use data loss prevention (DLP) techniques and encryption to reduce exposure risk.

### Establish Evaluation and Red-Teaming Processes

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Governance.md#establish-evaluation-and-red-teaming-processes)
*   [Continuously evaluate system behavior through human-in-the-loop feedback loops](https://learn.microsoft.com/en-us/azure/ai-foundry/how-to/online-evaluation).

*   [Conduct adversarial testing (red-teaming) to identify failure modes in agent collaboration or unintended capabilities](https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/ai-red-teaming-agent).

*   Track hallucination rates and bias impacts using Azure AI Evaluation tools or similar frameworks.

### Provide Training and Documentation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/governance/Governance.md#provide-training-and-documentation)
*   Train teams on your RAI framework and decision-making criteria.

*   Document system design choices, model limitations, data sources, and intended uses.

*   Ensure users and stakeholders understand system capabilities and boundaries, particularly in customer-facing scenarios.

* * *

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Memory.md
---
Title: multi-agent-reference-architecture/docs/memory/Memory.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Memory.md

Markdown Content:
# multi-agent-reference-architecture/docs/memory/Memory.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Memory.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fmemory%2FMemory.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fmemory%2FMemory.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Memory.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Memory.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Memory.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
        *         Memory.md  
        *         Short-Term-Memory.md  

    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[memory](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/memory)

/
# Memory.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: howlowck](https://avatars.githubusercontent.com/u/338265?v=4&size=40)](https://github.com/howlowck)[howlowck](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=howlowck)

[renamed md component to .hbs (handlebars)](https://github.com/microsoft/multi-agent-reference-architecture/commit/ada2d15cc79565ba6f852b7476724394c742abd6)

success

Jun 17, 2025

[ada2d15](https://github.com/microsoft/multi-agent-reference-architecture/commit/ada2d15cc79565ba6f852b7476724394c742abd6)·Jun 17, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/memory/Memory.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/memory/Memory.md)History

23 lines (17 loc) · 965 Bytes

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[memory](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/memory)

/
# Memory.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

23 lines (17 loc) · 965 Bytes

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/memory/Memory.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Edit and raw actions

# Memory

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Memory.md#memory)

_Last updated: 2025-05-18_

Memory is a foundational aspect of multi-agent systems, shaping how agents understand context, make decisions, and collaborate effectively. This chapter introduces two core memory types in multi-agent systems:

*   **Short-term Memory (STM):** Enables agents to maintain recent context within an active session (also known as conversation history), supporting coherent interaction and task coordination across agents.
*   **Long-term Memory (LTM):** Provides persistence of information across sessions, allowing agents to recall knowledge, preferences, and outcomes over time to provide personalized experiences.

Designing STM and LTM in multi-agent systems brings unique challenges around synchronization, ownership, privacy, and data consistency. The following sections outline key patterns and trade-offs for integrating effective memory into your architecture.

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md
---
Title: multi-agent-reference-architecture/docs/memory/Short-Term-Memory.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md

Markdown Content:
_Last updated: 2025-05-26_

When building the STM (Short-Term Memory) layer for a multi-agent system, the storage engine choice is critical. STM typically serves to persist conversation history, contextual state, and intermediary data that agents use to manage context and continuity during workflows.

This topic covers:

*   [Key requirements](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#key-requirements)
*   [Design approaches](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#design-approaches)
    *   [Shared memory](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#1-shared-memory)
    *   [Distributed memory](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#2-distributed-memory)
    *   [Hybrid memory](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#3-hybrid-memory)

*   [Data retention](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#data-retention)

* * *

## Key Requirements

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#key-requirements)
*   **Fast Read/Write Performance:** Conversations and agent states change quickly, requiring low-latency operations.
*   **Flexible Schema:** Messages and state objects may evolve over time, especially if you enrich them with metadata, add new message types, or change the workflow.
*   **Scalability:** As concurrent conversations and active sessions grow, the storage must scale horizontally.
*   **Simple Data Access Patterns:** Retrieval by conversation/session ID, time range, or participant/user.

Given those requirements, document-oriented NoSQL databases are preferable. They typically offer:

*   **Flexible Schema:** Easily accommodates changing or varied agent message formats without migrations.
*   **Nested/Hierarchical Data:** Supports complex, nested data structures ideal for conversation history.
*   **Horizontal Scalability:** Designed for high throughput, automatically scales as data and sessions increase, and supports partitioning for session cleanup.
*   **Efficient Retrieval:** Optimized for access patterns (by keys, IDs, timestamps) common in chat and STM use cases.

> As a reference, see [How Microsoft Copilot scales to millions of users with Azure Cosmos DB](https://devblogs.microsoft.com/cosmosdb/how-microsoft-copilot-scales-to-millions-of-users-with-azure-cosmos-db/)

* * *

## Design approaches

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#design-approaches)
### 1. Shared Memory

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#1-shared-memory)
All participating agents read and write session context to a centralized documents collection, which acts as the single source of truth.

Loading

flowchart LR
    Orchestrator[Orchestrator agent]
    SpecializedAgent1(Specialized agent 1)
    SpecializedAgentN(Specialized agent N)
    OrchestratorStore[(Docs <br/>collection)]

    Orchestrator --> SpecializedAgent1
    Orchestrator --> SpecializedAgentN
    Orchestrator a1@==>OrchestratorStore
    SpecializedAgent1 a2@==>OrchestratorStore
    SpecializedAgentN a3@==>OrchestratorStore
  a1@{ animate: true }
  a2@{ animate: true }
  a3@{ animate: true }

#### Key Characteristics

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#key-characteristics)
*   **Simplicity**: Easy to implement and operate.
*   **Unified Traceability**: A complete interaction content in one place, ideal for debugging and auditing.
*   **Consistent Context**: All agents can access the latest, synchronized session data.

#### Data Modeling

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#data-modeling)
Consider designing the documents to capture:

*   **Session ID:** Unique ID that groups all messages within the same conversation.
*   **Message ID:** Unique ID for each individual message.
*   **User ID**: Tracks the end-user (if applicable).
*   **Source:** Identifies which agent generated the message.
*   **Message:** Includes messages from different authors (such as users, assistants, tools, or system/developer) and the actual message payload. If authored by the orchestrator, include planning steps and which agents were invoked.
*   **Session Metadata:** Additional data relevant for the session (e.g. communication channel, tags).
*   **Timestamp:** When the message was written.

> **Leverage chat history message objects from agentic frameworks rather than normalizing data when possible**. Frameworks such as Semantic Kernel and LangChain already provide rich, extensible and tested chat history objects. Storing the full object as message helps on troubleshooting scenarios (e.g. more detailed information available and the ability to reconstruct the exact conversation history).

#### Trade-offs

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#trade-offs)
*   **Scale Limitations**: One store can become a bottleneck with high throughput.
*   **Security and Privacy limitations:** Harder to restrict message visibility between agents.
*   **Potential Data Pollution**: An agent may write irrelevant data for the other agents, lowering context quality.

> To prevent data pollution, one effective strategy is to isolate each agent's documents within the same collection by incorporating agent-specific data into the message ID (e.g., `<session_id>-<agent_id>`). This structure can then be used to reliably query memory information for individual agents

* * *

### 2. Distributed Memory

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#2-distributed-memory)
Each participating agent maintains its own documents collection, storing only the context and messages relevant to its domain. Correlation between messages produced by all agents is achieved through a session ID.

Loading

flowchart LR
    SpecializedAgent1(Specialized agent 1)
    SpecializedAgentN(Specialized agent N)
    OrchestratorStore[(Docs <br/>collection)]
    Agent1Store[(Docs <br/>collection)]
    AgentNStore[(Docs <br/>collection)]
    Orchestrator --> SpecializedAgent1
    Orchestrator --> SpecializedAgentN
    Orchestrator a1@==>OrchestratorStore
    SpecializedAgent1 a2@==>Agent1Store
    SpecializedAgentN a3@==>AgentNStore
  a1@{ animate: true }
  a2@{ animate: true }
  a3@{ animate: true }

### Key Characteristics

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#key-characteristics-1)
*   **Scalability**: Agents can scale storage independently.
*   **Isolation and Privacy:** Avoids cross-agent context leakage; enables agent-specific retention policies.
*   **Flexibility:** Agents can optimize memory data modeling for their use case.

#### Data Modeling

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#data-modeling-1)
The same recommendations from [Shared memory data modeling](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#data-modeling) design applies to distributed memory except the `source` data that is not needed, given the documents for each agent are logically and physically isolated.

### **Trade-offs**

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#trade-offs-1)
*   **Auditing complexity:** Reconstructing the full session context requires aggregating queries from multiple collections.
*   **Synchronization:** Requires tight coordination on session/message IDs, or risk losing context.
*   **Management overhead:** Extra complexity for maintaining multiple collections.

### **When it's a best fit**

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#when-its-a-best-fit)
*   Large-scale, cross-team/department applications.
*   When privacy, isolation, or different data retention policies per agent are critical.
*   Where agents are implemented in different deployment boundaries (e.g. multi-cloud).

* * *

### 3. Hybrid Memory

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#3-hybrid-memory)
In this approach, memory is shared only within explicit subgroups of agents. For example, a "private chat" is scoped to a working group of specialized agents collaborating on a task, invisible to others.

Loading

flowchart LR
    SpecializedAgent1(Specialized agent 1)
    SpecializedAgent2(Specialized agent 2)
    SpecializedAgentN(Specialized agent N)
    PrivateChatStore[(Docs <br/>collection)]
    AgentNChatStore[(Docs <br/>collection)]
    OrchestratorStore[(Docs <br/>collection)]
    Orchestrator --> SpecializedAgent1
    Orchestrator --> SpecializedAgent2
    Orchestrator --> SpecializedAgentN
    subgraph Private Chat
      SpecializedAgent1 a1@==>PrivateChatStore
      SpecializedAgent2 a2@==>PrivateChatStore
    end
    SpecializedAgentN a3@==>AgentNChatStore
    Orchestrator a4@==>OrchestratorStore
  a1@{ animate: true }
  a2@{ animate: true }
  a3@{ animate: true }
  a4@{ animate: true }

### Key Characteristics

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#key-characteristics-2)
*   **Customizable context sharing**: Only selected agents have access to the memory group.
*   **Fine-grained access control:** Supports privacy requirements; only a subset of agents see the context.
*   **Natural sharding:** Splits load by team/task force.

### Data modeling

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#data-modeling-2)
The same recommendations from [Shared memory data modeling](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#data-modeling) design applies to distributed memory, except the `source` data is not needed for the isolated collections.

### Trade-offs

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#trade-offs-2)
*   **Management overhead:** Extra complexity for group membership, permissions, and context boundaries.
*   **Fragmentation:** Auditing and reconstructing sessions across overlapping groups is more complex.
*   **Consistency challenges:** Context splits and reconciliation logic may be required.

### **When it's a best fit**

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#when-its-a-best-fit-1)
*   Multi-domain collaboration (e.g., escalation, hand-off, cross-expert panels).
*   Compliance-focused, privacy-sensitive workflows.

* * *

## Recommended Practices

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#recommended-practices)
*   **Always include traceability fields:**`session_id`, originating agent, user, or system, and timestamps.
*   **Store the agent/tool/origin for each message.** Critical for audit and debugging, especially when using shared or group memory.
*   **Session Metadata Matters:** Record context like session status, involved users, communication channel, and group membership for each session.
*   **Implement unique identifiers for correlation:** When using distributed or selective memory, always correlate on `session_id`.
*   **Record orchestrator reasoning:** Orchestrator STM should capture its internal planning, delegation choices, invoked agents/tools, and their responses, not just its final responses.
*   **Security and Privacy:** Apply access control on memory access based on agent roles, group memberships, and message sensitivity.

* * *

## Data Retention

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#data-retention)
While STM is suitable for hot, fast-access storage, it is recommended to archive conversation data after a defined period—such as when a session expires or after a set number of days. This practice serves several key purposes:

*   **Cost Optimization:** Cold storage (e.g. blob storage or data lake) is significantly cheaper than high-performance databases, reducing costs for long-term historical data retention.
*   **Analytics & Insights:** Archived conversations can drive analytics, back-office dashboards, and system improvement efforts. The archived data is a rich resource for both business and technical analysis.

### Recommendations

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/memory/Short-Term-Memory.md#recommendations)
1.   **Retention Policy:** Define policies for how long data remains in hot storage before being archived or deleted.
2.   **ETL/Archiving Job:** Design a job that periodically move expired session documents from STM to a cold storage.
3.   **Indexing for Analytics:** Optionally, batch-load archived data into an analytics warehouse for reporting and custom queries.

* * *

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/observability/Observability.md
---
Title: multi-agent-reference-architecture/docs/observability/Observability.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/observability/Observability.md

Markdown Content:
# multi-agent-reference-architecture/docs/observability/Observability.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/observability/Observability.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fobservability%2FObservability.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fobservability%2FObservability.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/observability/Observability.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/observability/Observability.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/observability/Observability.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
        *         Observability.md  

    *          reference-architecture  
    *          security  
    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[observability](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/observability)

/
# Observability.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

![Image 3: Daiane Galvao](https://github.githubassets.com/images/gravatars/gravatar-user-420.png?size=40)![Image 4: Daiane Galvao](https://github.githubassets.com/images/gravatars/gravatar-user-420.png?size=40)

Daiane Galvao

and

Daiane Galvao

[fix(evaluation): apply linter adjustments](https://github.com/microsoft/multi-agent-reference-architecture/commit/8cefec8f81b724a7b74e72f52966f8c074dca2c5)

success

Oct 21, 2025

[8cefec8](https://github.com/microsoft/multi-agent-reference-architecture/commit/8cefec8f81b724a7b74e72f52966f8c074dca2c5)·Oct 21, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/observability/Observability.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/observability/Observability.md)History

37 lines (27 loc) · 1.63 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[observability](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/observability)

/
# Observability.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

37 lines (27 loc) · 1.63 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/observability/Observability.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Outline

Edit and raw actions

# Observability

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/observability/Observability.md#observability)

_Last updated: 2025-10-21_

Building observable multi-agent systems requires expanding the traditional pillars of logs, metrics, and traces to address the unique challenges of AI. This involves capturing specialized signals such as agent actions, tool usage, model invocations, and response patterns, to effectively debug, monitor, and optimize agent performance across key areas:

*   **Agent Communication**: Tracking inter-agent message flows, coordination patterns, and communication bottlenecks
*   **Performance Monitoring**: Measuring response times, resource utilization, and throughput across distributed agents
*   **Error Handling**: Detecting failures, cascading errors, and recovery mechanisms in agent workflows
*   **Security & Compliance**: Monitoring for unauthorized access, data leaks, and regulatory compliance across agent interactions

## Evaluation-Driven Observability

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/observability/Observability.md#evaluation-driven-observability)

Observability gives us metrics, but **evaluation** is the process of analyzing that data (and performing tests) to determine how well an AI agent is performing and how it can be improved. In other words, once we have traces and metrics, how we can use them to judge the agent and make decisions?

For AI evaluation strategies, see the **[Evaluation](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/evaluation/Evaluation.md)** section.

For reference:

*   [Monitoring Generative AI applications](https://learn.microsoft.com/en-us/ai/playbook/technology-guidance/generative-ai/mlops-in-openai/monitoring/monitoring)
*   [Observability in Semantic Kernel](https://learn.microsoft.com/en-us/semantic-kernel/concepts/enterprise-readiness/observability/)

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Conversational-SequenceDiagram.md
---
Title: multi-agent-reference-architecture/docs/reference-architecture/Conversational-SequenceDiagram.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Conversational-SequenceDiagram.md

Markdown Content:
# multi-agent-reference-architecture/docs/reference-architecture/Conversational-SequenceDiagram.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Conversational-SequenceDiagram.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Freference-architecture%2FConversational-SequenceDiagram.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Freference-architecture%2FConversational-SequenceDiagram.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Conversational-SequenceDiagram.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Conversational-SequenceDiagram.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Conversational-SequenceDiagram.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
        *         Conversational-SequenceDiagram.md  
        *         Patterns.md  
        *         Reference-Architecture.md  
        *         architecture.drawio.svg  

    *          security  
    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/reference-architecture)

/
# Conversational-SequenceDiagram.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: howlowck](https://avatars.githubusercontent.com/u/338265?v=4&size=40)](https://github.com/howlowck)[howlowck](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=howlowck)

[renamed md component to .hbs (handlebars)](https://github.com/microsoft/multi-agent-reference-architecture/commit/ada2d15cc79565ba6f852b7476724394c742abd6)

success

Jun 17, 2025

[ada2d15](https://github.com/microsoft/multi-agent-reference-architecture/commit/ada2d15cc79565ba6f852b7476724394c742abd6)·Jun 17, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/reference-architecture/Conversational-SequenceDiagram.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/reference-architecture/Conversational-SequenceDiagram.md)History

56 lines (46 loc) · 1.83 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/reference-architecture)

/
# Conversational-SequenceDiagram.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

56 lines (46 loc) · 1.83 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/reference-architecture/Conversational-SequenceDiagram.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Edit and raw actions

# A Conversational Sequence Diagram

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Conversational-SequenceDiagram.md#a-conversational-sequence-diagram)

_Last updated: 2025-05-16_

Loading

sequenceDiagram
    participant User
    participant UserApp as User Application
    participant Orch as Orchestrator
    participant Class as Classifier
    participant AgReg as Agent Registry
    participant Super as Supervisor Agent
    participant Agent1 as Agent 1 (Local)
    participant Agent2 as Agent 2 (Local)
    participant KnowL as Knowledge Layer
    participant StorL as Storage Layer

    User->>UserApp: 1. Submit complex query
    UserApp->>Orch: 2. Forward request
    Orch->>StorL: 3. Load conversation history
    StorL-->>Orch: 4. Return context
    Orch->>Class: 5. Classify query
    Class->>Class: 6. Determine multi-agent needed
    Class->>AgReg: 7. Get matching agents
    AgReg-->>Class: 8. Return Agents 1 & 2
    Class-->>Orch: 9. Return classification

    Orch->>Orch: 10. Allocate context window
    Orch->>Super: 11. Send user's request & agents info to be invoked
    Super->>Super: 12. Decompose request based on agents' domains
    Super->>Agent1: 13. Request within agent 1 domain
    Super->>Agent2: 14. Request within agent 2 domain

    Agent1->>KnowL: 15. Query knowledge
    KnowL-->>Agent1: 16. Return information
    Agent2->>KnowL: 17. Query knowledge
    KnowL-->>Agent2: 18. Return information

    Agent1->>Agent1: 19. Generate response Agent 1
    Agent2->>Agent2: 20. Generate response Agent 2
    Agent1-->>Super: 21. Return response Agent 1
    Agent2-->>Super: 22. Return response Agent 2

    Super->>Super: 23. Merge responses
    Super->>Super: 24. Synthesize final response
    Super-->>Orch: 25. Return unified response

    Orch->>StorL: 26. Store interaction
    StorL-->>Orch: 27. Acknowledge
    Orch-->>UserApp: 28. Return response
    UserApp-->>User: 29. Display answer

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md
---
Title: multi-agent-reference-architecture/docs/reference-architecture/Patterns.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md

Markdown Content:
_Last updated: 2025-05-14_

This document catalogs key design patterns used in the Multi-Agent Reference Architecture. Each pattern contributes to the system's modularity, scalability, governance, or performance.

## 1. Semantic Router with LLM Fallback

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md#1-semantic-router-with-llm-fallback)
**Intent-based routing optimized for cost and performance.**

*   Use a lightweight NLU or SLM classifier for initial routing.
*   If classifier confidence is low, escalate to a more expensive LLM.
*   Benefit: Reduces LLM usage while maintaining accuracy.

sequenceDiagram
    participant User
    participant Orchestrator
    participant NLU
    participant LLM

    User->>Orchestrator: Send query
    Orchestrator->>NLU: Classify intent
    alt Confident match
        NLU-->>Orchestrator: Intent Label
        Orchestrator-->>Agent: Route to matched agent
    else Low confidence
        Orchestrator->>LLM: Generate best-match intent
        LLM-->>Orchestrator: Intent Label
        Orchestrator-->>Agent: Route to matched agent
    end

## 2. Dynamic Agent Registry (Service Mesh for Agents)

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md#2-dynamic-agent-registry-service-mesh-for-agents)
**Agent discovery based on capabilities and metadata.**

*   Agents register with descriptors (capabilities, tags, embeddings).
*   Registry supports runtime resolution by orchestrator.
*   Benefit: Supports plug-and-play extensibility and self-healing behavior.

sequenceDiagram
    participant Admin as Admin
    participant AdminApp as Admin Interface
    participant Orch as Orchestrator
    participant AgReg as Agent Registry
    participant ValM as Evaluation
    participant Agent3 as Agent
    participant StorL as Storage Layer

    Admin->>AdminApp: Request to register new agent
    AdminApp->>Orch: Send registration request
    Orch->>+AgReg: Forward registration request
    AgReg->>AgReg: Generate agent ID and credentials
    AgReg->>Agent3: Probe agent endpoint
    Agent3-->>AgReg: Return capability manifest
    AgReg->>AgReg: Validate schema compliance
    AgReg->>AgReg: Check security requirements
    AgReg->>StorL: Store agent metadata
    StorL-->>AgReg: Confirm storage
    AgReg->>+ValM: Evaluate new configuration
    ValM->>StorL: Request Evaluation Data Set
    StorL-->>ValM: Evaluation Data Set
    loop Orchestration Evaluation
        ValM->>Agent3: Submit prompt
        Agent3-->>ValM: Response
    end
    ValM-->>-AgReg: Evaluation response

    alt Evaluation Passed
        AgReg->>Agent3: Send registration confirmation
        Agent3-->>AgReg: Acknowledge registration
        AgReg->>StorL: Update registry storage
        StorL-->>AgReg: Confirm update
    else Evaluation Not Passed
        AgReg->>Agent3: Send registration Denied
        Agent3-->>AgReg: Acknowledge registration Denied
        AgReg->>StorL: Update storage
        StorL-->>AgReg: Confirm update
    end
    AgReg-->>-Orch: Return registration status
    Orch-->>AdminApp: Report registration status
    AdminApp-->>Admin: Display confirmation and agent details

## 3. Semantic Kernel Orchestration with Skills

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md#3-semantic-kernel-orchestration-with-skills)
**Composable orchestration using reusable agent capabilities.**

*   Each "skill" encapsulates an agent function.
*   Orchestrator chains skills with memory, planning, and goals.
*   Benefit: Encourages modular and context-aware execution.

sequenceDiagram
    title Semantic Kernel Orchestration with Skills

    participant User
    participant Orch as SK-Orchestrator
    participant Memory
    participant Planner
    participant Goal
    participant SkillA as Skill: Search
    participant SkillB as Skill: Summarize
    participant SkillC as Skill: Recommend

    User->>Orch: Submit query / task
    Orch->>Memory: Retrieve context
    Memory-->>Orch: Return relevant memory

    Orch->>Planner: Analyze task and context
    Planner-->>Orch: Return skill execution plan

    Orch->>Goal: Evaluate intent and goal alignment
    Goal-->>Orch: Confirm objective

    Orch->>SkillA: Execute Skill: Search
    SkillA-->>Orch: Return search results

    Orch->>SkillB: Execute Skill: Summarize
    SkillB-->>Orch: Return summary

    Orch->>SkillC: Execute Skill: Recommend
    SkillC-->>Orch: Return recommendation

    Orch-->>User: Deliver final result

## 4. Local & Remote Agent Execution

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md#4-local--remote-agent-execution)
**Federated agent model with supervisor coordination.**

*   Local supervisor delegates tasks to local or remote agents.
*   Secure channels maintain observability and traceability.
*   Benefit: Enables scalability across networks or geographies.

sequenceDiagram
    title Local & Remote Agent Execution
    participant User
    participant UserApp as User Application
    participant Orch as SK-Orchestrator
    participant Class as Classifier
    participant Super as Supervisor Agent
    participant AgReg as Agent Registry
    participant Agent1 as Agent 1 (Local)
    participant Agent2 as Agent 2 (Remote)
    participant KnowL as Knowledge Layer
    participant StorL as Storage Layer
    
    User->>UserApp: 1. Submit complex query
    UserApp->>Orch: 2. Forward request
    Orch->>StorL: 3. Load conversation history
    StorL-->>Orch: 4. Return context
    Orch->>Class: 5. Classify query
    Class->>Class: 6. Determine multi-agent needed
    Class->>AgReg: 7. Get matching agents
    AgReg-->>Class: 8. Return Agents 1 & 2
    Class-->>Orch: 9. Return classification
    
    Orch->>Orch: 10. Allocate context window
    Orch->>Super: 11. Coordinate multi-agent task
    Super->>Super: 12. Decompose task
    Super->>Agent1: 13. Process part 1
    Super->>Agent2: 14. Process part 2
    
    Agent1->>KnowL: 15. Query knowledge
    KnowL-->>Agent1: 16. Return information
    Agent2->>KnowL: 17. Query knowledge
    KnowL-->>Agent2: 18. Return information
    
    Agent1->>Agent1: 19. Generate response 1
    Agent2->>Agent2: 20. Generate response 2
    Agent1-->>Super: 21. Return part 1
    Agent2-->>Super: 22. Return part 2
    
    Super->>Super: 23. Merge responses
    Super->>Super: 24. Synthesize final response
    Super-->>Orch: 25. Return unified response
    
    Orch->>StorL: 26. Store interaction
    StorL-->>Orch: 27. Acknowledge
    Orch-->>UserApp: 28. Return response
    UserApp-->>User: 29. Display answer

## 5. Layered (Onion) Architecture

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md#5-layered-onion-architecture)
**Separation of concerns by functional domain.**

*   Layers include Orchestration, Agent, Knowledge, Storage, Integration.
*   Each layer has bounded responsibilities and APIs.
*   Benefit: Improves maintainability, scalability, and testability.

## 6. MCP Integration Layer

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md#6-mcp-integration-layer)
**Decoupled agent-to-tool invocation with governance.**

*   MCP server abstracts tool APIs from agents.
*   Policies control access, parameters, and invocation flow.
*   Benefit: Adds auditability, policy enforcement, and centralized logic.

Loading

sequenceDiagram
    title MCP Integration Layer – Decoupled Agent-to-Investment Tool Invocation

    participant Agent as Agent (e.g. Investment Advisor)
    participant MCP as MCP Server
    participant Policy as Policy Engine
    participant Tool as Tool API (e.g. StockQuotes, RiskAnalysis)
    participant Audit as Audit Log

    Agent->>MCP: Request to invoke "GetStockQuote" tool (e.g. for AAPL)
    MCP->>Policy: Evaluate access rules and validate parameters
    Policy-->>MCP: Access granted with constraints

    MCP->>Tool: Call StockQuotes API with validated input
    Tool-->>MCP: Return quote data (price, volume, trend)

    MCP->>Audit: Log tool invocation and response
    MCP-->>Agent: Return investment data result

## 7. RAG (Retrieval-Augmented Generation)

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md#7-rag-retrieval-augmented-generation)
**Enhancing responses with contextual data from vector stores.**

*   Pre-indexed content stored in vector DBs.
*   Orchestrator and agents query for grounding facts.
*   Benefit: Improves factual accuracy and reduces hallucination.

Loading

sequenceDiagram
    participant Agent
    participant VectorDB
    participant Knowledge Store
    participant LLM

    Agent->>VectorDB: Query embeddings
    VectorDB-->>Agent: Top-k docs
    Agent->>LLM: Compose prompt with documents
    LLM-->>Agent: Factual response

## 8. Conversation-Aware Orchestration

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md#8-conversation-aware-orchestration)
**Adaptive behavior based on memory and context.**

*   Conversation history is stored and retrieved by orchestrator.
*   Agents can use long-term and short-term memory cues.
*   Benefit: Supports personalization, continuity, and context-awareness.

## 9. Agent-to-Agent Communication

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md#9-agent-to-agent-communication)
**Cooperative task delegation between agents.**

*   Agents interact via orchestrator or directly through scoped protocols.
*   Registry tracks active agents and routing preferences.
*   Benefit: Supports delegation, specialization, and parallelization.

Loading

sequenceDiagram
    participant Orch as Orchestrator
    participant Agent1
    participant Agent2
    participant Agent3
    participant Stor as Storage
    participant MQ as Message Queue

    %% --- Pattern 1: Orchestrator Mediated Communication ---
    Note over Agent1,Agent2: Pattern 1: Orchestrator Mediated
    Agent1->>Orch: Request info from Agent 2
    Orch->>Agent2: Forward request to Agent 2
    Agent2-->>Orch: Send response
    Orch->>Stor: Log inter-agent communication
    Orch-->>Agent1: Forward response to Agent 1

    %% --- Pattern 2: Direct via Stdin/out or A2A with Notification to Orchestrator ---
    Note over Agent1,Agent3: Pattern 2: Direct (Stdin/Stdout or A2A) with Orchestrator Notification
    Agent1->>Orch: Notify intent to contact Agent 3 (Remote)
    Orch->>Agent1: Approve direct communication
    Agent1->>Agent3: Direct request (via stdin/out or A2A)
    Agent3-->>Agent1: Direct response
    Agent1->>Orch: Report interaction completion
    Orch->>Stor: Log interaction

    %% --- Pattern 3: Pub/Sub Communication ---
    Note over Agent1,MQ: Pattern 3: Pub/Sub Messaging
    Agent1->>MQ: Publish message (topic: data_request)
    MQ->>Agent2: Subscribed agent receives message
    Agent2->>MQ: Publish response
    MQ->>Agent1: Deliver response
    MQ->>Stor: Log all communications

## 10. Skill Chaining with Planning Support

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md#10-skill-chaining-with-planning-support)
**Goal-oriented execution via automatic chaining of capabilities.**

*   Planner creates execution path from available skills.
*   Each skill is stateless, composable, and memory-aware.
*   Benefit: Unlocks complex multi-step interactions.

Loading

sequenceDiagram
    participant Orchestrator
    participant Skill 1
    participant Skill 2
    participant Memory

    Orchestrator->>Memory: Load context
    Orchestrator->>Skill 1: Execute
    Skill 1-->>Orchestrator: Output 1
    Orchestrator->>Skill 2: Execute
    Skill 2-->>Orchestrator: Output 2
    Orchestrator->>Memory: Save updated context

* * *

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md
---
Title: multi-agent-reference-architecture/docs/reference-architecture/Reference-Architecture.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md

Markdown Content:
_Last updated: 2025-08-18_

The architecture below illustrates a modular and governed multi-agent system, supporting both local and remote agents through a central orchestration layer. At its core, the Orchestrator (e.g., Semantic Kernel) coordinates agent interactions, consults a classifier for intent routing, and uses a registry for agent discovery and lifecycle management. The system integrates with knowledge bases and vector databases, and maintains context and state through a persistent storage layer. Integration with external tools is supported through an MCP (Model Context Protocol) server. This design ensures flexibility, extensibility, and strong control boundaries between components, allowing seamless onboarding of new models, tools, and communication patterns.

[![Image 1: Architecture Diagram](https://github.com/microsoft/multi-agent-reference-architecture/raw/main/docs/reference-architecture/architecture.drawio.svg)](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/architecture.drawio.svg)

## Components' breakdown

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#components-breakdown)
### User Application

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#user-application)
*   The interface layer that facilitates user interaction with the multi-agent system.
*   It abstracts the complexity of the underlying architecture and provides a consistent, user-friendly experience.

**How it works**: Typically implemented as web applications, mobile apps, chat interfaces, APIs, or embedded widgets in other applications. It handles:

*   User authentication and session management
*   Input formatting and validation
*   Response rendering and formatting
*   Error handling and user feedback
*   User preference management

### Orchestrator (Semantic Kernel)

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#orchestrator-semantic-kernel)
The central coordination component that manages the flow of requests and responses throughout the system. It provides unified management, ensuring appropriate routing, maintaining context, and handling the lifecycle of requests.

**How it works**: The orchestrator receives requests from the User Application, determines how to process them, coordinates with the appropriate components, maintains state, and eventually returns responses.

#### Implementation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#implementation)
Often structured as a core orchestration service with:

*   Request/response lifecycle management
*   Context preservation across interactions
*   It determines the appropriate functions, plugins, or agents to invoke using planners or semantic functions.
*   Fallback and error recovery mechanisms

Semantic Kernel provides:

*   Semantic function orchestration (organizing and sequencing AI functions)
*   Memory and context management
*   Plugin architecture for extensibility
*   Planners that can decompose complex tasks into simpler steps
*   Integration with various AI models and services
*   Native support for multi-agent scenarios
*   Cross-platform compatibility (multiple programming languages, check the features compatibility)

### Classifier (NLU, SLM, LLM)

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#classifier-nlu-slm-llm)
The component responsible for understanding user inputs and determining the appropriate routing within the system. It ensures that user requests are properly understood and directed to the most suitable agent, improving response quality and system efficiency.

**How it works**: Analyzes the content, context, and intent of user inputs to categorize them and determine appropriate handling.

> The approach involves using options ranging from less to more expensive ones, NLU -> SLM -> LLM | SML based on certainty to determine the use of intent or continuation. If no intent is detected by the end of the process, return "IDK" (I Don’t Know).

**Implementation:**

It can be implemented using a variety of technologies, including but not limited to:

*   NLU (Natural Language Understanding): Extracts intent and entities
*   SLM (Statistical Language Models): Used for pattern recognition and classification
*   LLM | SLM (Large Language Models | Small Language Models): Provide sophisticated understanding of complex inputs

### Agent Registry

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#agent-registry)
See [Agent Registry Page](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/agent-registry/Agent-Registry.md) for more detail

### Knowledge Layer

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#knowledge-layer)
Repositories of structured and semi-structured knowledge that agents can reference. They provide domain-specific information that enhances agent capabilities beyond what's possible with generic AI models alone.

**How it works**: Organizes knowledge into accessible formats, often including taxonomies, ontologies, and semantic relationships.

**Implementation:**

*   Document databases
*   Knowledge graphs
*   Content management systems with APIs
*   Specialized domain knowledge bases
*   FAQ systems and support documentation
*   Expert-curated information repositories

> Recommended practices: Knowledge should be properly structured, tagged, versioned, and regularly updated to maintain accuracy and relevance.

### Supervisor Agent

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#supervisor-agent)
A specialized agent responsible for coordinating the activities of other agents to solve complex tasks. It enables decomposition of complex tasks into subtasks that can be handled by specialized agents, then synthesizes their outputs into coherent responses.

**How it works**: Receives high-level tasks, breaks them down, delegates to appropriate specialized agents, monitors progress, aggregates results, and ensures overall task completion.

**Implementation:**

*   Task planning algorithms
*   Dependency tracking systems
*   Agent selection and routing logic
*   Result aggregation and synthesis capabilities
*   Error handling and retry mechanisms
*   Conflict resolution for contradictory inputs
*   High-level reasoning models (usually LLMs or SLMs)

#### Recommended practices

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#recommended-practices)
*   Monitor agent overlap in terms of knowledge domain and action scope to prevent redundancy and confusion.
*   Avoid keeping highly similar agents separate, as this can degrade the performance of the orchestrator or intent classifier.
*   Refactor or group similar agents under a shared interface or capability to streamline classification and routing.
*   Introduce agent supervisors as the architecture scales across domains—these components help manage and abstract groups of related agents.
*   Use hierarchical organization (e.g., supervisor → agent group) to maintain clarity, scalability, and ease of intent resolution.

### Agent #1, #2, #3, #4 (with MCP Client)

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#agent-1-2-3-4-with-mcp-client)
Specialized AI agents designed to handle specific domains, tasks, or capabilities. Domain specialization allows for deeper expertise and better performance in specific areas compared to general-purpose agents.

**How it works**: Each agent focuses on a particular domain (e.g., finance, healthcare, coding) or function (e.g., summarization, research, creative writing), applying specialized knowledge, models, or techniques to user requests.

**Implementation:**

*   Domain-specific LLM fine-tuning
*   RAG (Retrieval-Augmented Generation) with domain knowledge
*   Specialized algorithms for domain-specific tasks
*   Local or remote execution depending on resource requirements
*   Self-assessment of capability and confidence levels

#### MCP Client Component

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#mcp-client-component)
*   Enables standardized communication with external tools via MCP
*   Manages discovery of available tools and capabilities
*   Handles authentication and authorization for tool access
*   Maintains connection state and manages re-connections
*   Formats requests and responses according to MCP specification
*   Provides tool usage analytics and error handling

#### Differences between Local and Remote Agents

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#differences-between-local-and-remote-agents)
*   Local agents run within the same environment as the orchestrator
*   Remote agents operate across network boundaries
*   Remote agents require additional security and reliability considerations
*   Communication patterns differ (in-memory vs. network protocols)
*   Deployment and scaling strategies vary significantly
*   Resource management approaches differ substantially

### Conversation History

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#conversation-history)
A persistent store of user-agent interactions and conversation flows. It enables context-aware responses, supports learning from past interactions, and provides an audit trail of system behavior.

**How it works**: Records each turn in a conversation, maintaining user inputs, agent responses, and associated metadata in a structured, queryable format.

**Implementation:**

*   Specialized conversation stores or time-series databases
*   Hierarchical data models (user → session → conversation → turn)
*   Indexing for efficient context retrieval
*   Compression and archiving strategies for older data
*   Query optimization for contextual lookups
*   Privacy controls and data retention policies

#### Agent State

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#agent-state)
Persistent storage of agent operational status, configuration, and runtime state. It enables continuity across sessions, recovery from failures, and adaptation based on past experiences.

**How it works**: Maintains both static configuration and dynamic runtime state for each agent, allowing them to resume operations and maintain learned behaviors.

**Implementation:**

*   Key-value stores for fast state access
*   State versioning for consistency
*   Snapshot mechanisms for point-in-time recovery
*   Caching strategies for performance optimization
*   Conflict resolution for concurrent updates
*   State migration for version compatibility

### Registry Storage

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#registry-storage)
Specialized storage for the Agent Registry, maintaining agent metadata, capabilities, and operational history. It provides the persistent data layer for the Agent Registry, ensuring consistent agent information across system restarts and updates.

**How it works**: Stores comprehensive information about each agent, including capabilities, endpoints, security credentials, performance metrics, and version history.

**Implementation:**

*   Structured database (relational or document)
*   Query-optimized schema for capability lookups
*   Transaction support for consistent updates
*   Versioning for agent evolution tracking
*   Audit logging for security compliance
*   Backup and recovery mechanisms

> Best practices: Implementing appropriate access controls, regular backup procedures, and efficient querying patterns for agent discovery

### Integration Layer & MCP Server

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#integration-layer--mcp-server)
A standardized interface layer that connects agents to external tools, services, and data sources. It provides a consistent way for agents to access external capabilities without needing to implement custom integrations for each tool.

**How it works**: Implements the Model Context Protocol (MCP) to expose tools as a standardized service that agents can discover and invoke.

**Implementation:**

*   MCP server implementation exposing tool APIs
*   Authentication and authorization controls
*   Request validation and error handling
*   Tool discovery and capability description
*   Usage monitoring and rate limiting
*   Versioning and backward compatibility

#### Key sub components

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#key-sub-components)
1.   Tool Adapters: Convert native tool APIs to MCP-compatible formats
2.   Security Gateway: Manages authentication and authorization
3.   Request Router: Directs requests to appropriate tools
4.   Response Formatter: Ensures consistent response formats
5.   Monitoring System: Tracks usage, performance, and errors

> Best practices: Implementing robust security controls, comprehensive monitoring, and maintaining clear documentation of exposed tool capabilities.

## Sequence diagram

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#sequence-diagram)Loading

sequenceDiagram
    participant User
    participant UserApp as User Application
    participant Orch as Orchestrator
    participant Class as Classifier
    participant AgReg as Agent Registry
    participant Super as Supervisor Agent
    participant Agent1 as Agent 1 (Local)
    participant Agent2 as Agent 2 (Local)
    participant KnowL as Knowledge Layer
    participant StorL as Storage Layer

    User->>UserApp: 1. Submit complex query
    UserApp->>Orch: 2. Forward request
    Orch->>StorL: 3. Load conversation history
    StorL-->>Orch: 4. Return context
    Orch->>Class: 5. Classify query
    Class->>Class: 6. Determine multi-agent needed
    Class->>AgReg: 7. Get matching agents
    AgReg-->>Class: 8. Return Agents 1 & 2
    Class-->>Orch: 9. Return classification

    Orch->>Orch: 10. Allocate context window
    Orch->>Super: 11. Send user's request & agents info to be invoked
    Super->>Super: 12. Decompose request based on agents' domains
    Super->>Agent1: 13. Request within agent 1 domain
    Super->>Agent2: 14. Request within agent 2 domain

    Agent1->>KnowL: 15. Query knowledge
    KnowL-->>Agent1: 16. Return information
    Agent2->>KnowL: 17. Query knowledge
    KnowL-->>Agent2: 18. Return information

    Agent1->>Agent1: 19. Generate response Agent 1
    Agent2->>Agent2: 20. Generate response Agent 2
    Agent1-->>Super: 21. Return response Agent 1
    Agent2-->>Super: 22. Return response Agent 2

    Super->>Super: 23. Merge responses
    Super->>Super: 24. Synthesize final response
    Super-->>Orch: 25. Return unified response

    Orch->>StorL: 26. Store interaction
    StorL-->>Orch: 27. Acknowledge
    Orch-->>UserApp: 28. Return response
    UserApp-->>User: 29. Display answer

## Patterns

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Reference-Architecture.md#patterns)
Below are the most foundational patterns that shaped this architecture. For a complete catalog of design patterns used across scenarios, visit the [Full Pattern Reference](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/Patterns.md).

List of patterns that guided the proposed architecture.

1.   Semantic Router + LLM Fallback
2.   Dynamic Agent Registry (Service Mesh for Agents)
3.   Semantic Kernel Orchestrator with Skills
4.   Local & Remote Agent Execution
5.   Separation of Concerns Across Layers (Onion Architecture for Agent Systems)
6.   MCP Integration for Agent-Tool Communication
7.   RAG (Retrieval-Augmented Generation) Pipeline
8.   Conversation-Aware Agent Orchestration (Contextual state + history memory)
9.   Agent to Agent communication [Agent to Agent Communication Patterns](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/docs/Multi-Agent-Patterns.md#9-agent-to-agent-communication)

* * *

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/architecture.drawio.svg
---
Title: multi-agent-reference-architecture/docs/reference-architecture/architecture.drawio.svg at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/reference-architecture/architecture.drawio.svg

Markdown Content:
*   
    *   
AI CODE CREATION

        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS

        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY

        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE

        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
    *   
BY COMPANY SIZE

        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE

        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY

        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
    *   
EXPLORE BY TOPIC

        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE

        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES

        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
    *   
COMMUNITY

        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS

        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES

        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
    *   
ENTERPRISE SOLUTIONS

        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS

        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

## Provide feedback

We read every piece of feedback, and take your input very seriously.

Include my email address so I can be contacted 

## Saved searches

## Use saved searches to filter your results more quickly

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Freference-architecture%2Farchitecture.drawio.svg)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md
---
Title: multi-agent-reference-architecture/docs/security/Security.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md

Markdown Content:
_Last updated: 2025-05-12_

This document outlines the security considerations and best practices for implementing multi-agent systems in enterprise environments. The architecture prioritizes responsible AI usage, data protection, access control, and observability at every layer.

## Core Security Principles

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#core-security-principles)
### Identity Enforcement

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#identity-enforcement)
*   Agents and orchestrators authenticate via Azure AD or equivalent identity providers.
*   Role-based access control (RBAC) governs agent execution and orchestration permissions.
*   Ensure mutual authentication between agents using enterprise identity systems (Entra ID, SPIFFE, etc.).
*   Use X.509 certificates or JWTs signed by an internal CA to verify agent provenance.
*   Support rotating credentials for long-lived agents.

### Scoped Agent Capabilities

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#scoped-agent-capabilities)
*   Agent registry enforces capability declarations and metadata tagging.
*   Only approved capabilities can be executed in runtime.

### Data Governance & Storage Policies

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#data-governance--storage-policies)
*   All storage layers (state, conversation history, registry) support encryption-at-rest.
*   Retention policies are configurable per agent or orchestrator.

### Secure Communication

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#secure-communication)
*   All communication between agents, orchestrator, and external tools is encrypted via HTTPS or mutual TLS.
*   MCP protocol supports signed payloads and call tracing.

### Policy-Controlled Tool Invocation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#policy-controlled-tool-invocation)
*   MCP server validates tool access policies before invocation.
*   Integration layer enforces audit logging for all tool calls.

### Memory Management and Redaction

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#memory-management-and-redaction)
*   Short-term memory is scoped to current conversation thread.
*   Long-term memory undergoes PII redaction and consent-based storage.

### LLM Usage & Guardrails

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#llm-usage--guardrails)
*   Prompt templates include safety instructions.
*   Responses are filtered by safety classifiers and optionally passed through moderation APIs.

### Auditability and Observability

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#auditability-and-observability)
*   Every orchestration and agent call is logged with metadata: timestamp, caller identity, input hash, output hash.
*   Logs are shipped to centralized observability platform (e.g., Azure Monitor or OpenTelemetry).

### Adversarial Testing & Red Teaming

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#adversarial-testing--red-teaming)
*   Simulate attacks (prompt injection, message corruption, impersonation).
*   Use chaos security engineering to validate robustness of inter-agent communication.

### Agent Versioning and Rollback Strategy

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#agent-versioning-and-rollback-strategy)
*   Version every agent’s logic, prompt configuration, and communication contract (e.g., using SemVer).
*   Support graceful coexistence of multiple versions (e.g., v1 agents in production, v2 agents in testing).
*   Use feature flags or routing rules to selectively enable agent versions per customer or region.
*   Always enable immediate rollback to a previous version if anomalies are detected (e.g., via GitOps or CI/CD workflows).

### Business Continuity and User Safety

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#business-continuity-and-user-safety)
*   Establish SLOs for agent performance (latency, availability, decision quality).
*   Define user impact metrics before deployment (e.g., error rate, abandonment rate, CSAT).
*   Automate runtime health checks and user experience monitoring tied to release gates.
*   Include manual override mechanisms (e.g., pause/disable an agent class) without affecting the overall system.

## Enterprise Data Protection in RAG Scenario

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#enterprise-data-protection-in-rag-scenario)
### Document Indexing Layer

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#document-indexing-layer)
When indexing documents, ensure to include sensitivity and/or permissions (owner, edittable, etc) information in included as a retrivable field.

### Retrival Layer

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#retrival-layer)
When retriving/vector search for documents, filter on relevant sensitivity or permissions based on agent or user role or identity

### Agent (using RAG) Layer

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#agent-using-rag-layer)
Before generating response from the resulting document, ensure the retrieved documents are viewable by the user as another layer of protection

### Indentity Layer

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#indentity-layer)
Ensure that the user identity has roles or permissions associated and the identity is secured by following the "Identity Enforcement" section of this guide

## Compliance Considerations

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#compliance-considerations)
*   Support for GDPR/CCPA consent flows.
*   Optional on-premise deployment for sensitive workloads.
*   Integration with enterprise data loss prevention (DLP) systems.

## Future Additions

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Security.md#future-additions)
*   Integration with confidential computing enclaves (TEE).
*   Fine-grained token scopes for agents.
*   Agent-level anomaly detection models.

* * *

For implementation details and threat modeling scenarios, refer to the [Threat Model Worksheet](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/the).

* * *

{{ #include ../../components/discuss-button.hbs }}




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md
---
Title: multi-agent-reference-architecture/docs/security/Threat-Model.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md

Markdown Content:
# multi-agent-reference-architecture/docs/security/Threat-Model.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fsecurity%2FThreat-Model.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fsecurity%2FThreat-Model.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
        *         Security.md  
        *         Threat-Model.md  

    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[security](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/security)

/
# Threat-Model.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: howlowck](https://avatars.githubusercontent.com/u/338265?v=4&size=40)](https://github.com/howlowck)[howlowck](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=howlowck)

[renamed md component to .hbs (handlebars)](https://github.com/microsoft/multi-agent-reference-architecture/commit/ada2d15cc79565ba6f852b7476724394c742abd6)

success

Jun 17, 2025

[ada2d15](https://github.com/microsoft/multi-agent-reference-architecture/commit/ada2d15cc79565ba6f852b7476724394c742abd6)·Jun 17, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/security/Threat-Model.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/security/Threat-Model.md)History

86 lines (58 loc) · 2.61 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[security](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/security)

/
# Threat-Model.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

86 lines (58 loc) · 2.61 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/security/Threat-Model.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Outline

Edit and raw actions

# Multi-Agent Threat Model Worksheet

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md#multi-agent-threat-model-worksheet)

_Last updated: 2025-05-12_

This worksheet outlines potential threats and mitigation strategies for multi-agent systems in enterprise environments. It follows the STRIDE methodology (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege).

* * *

## 1. Spoofing

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md#1-spoofing)

**Threat:** Unauthorized agents impersonating trusted agents or orchestrators. **Mitigation:**

*   Use mutual TLS authentication.
*   Enforce Azure AD or federated identity providers for agent registration.
*   Sign agent registration payloads.

## 2. Tampering

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md#2-tampering)

**Threat:** Manipulation of agent messages, stored memory, or knowledge base content. **Mitigation:**

*   Use signed and encrypted communication channels.
*   Enable integrity checks on state and registry storage.
*   Log all message hashes for traceability.

## 3. Repudiation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md#3-repudiation)

**Threat:** Agents or orchestrators denying previous actions or interactions. **Mitigation:**

*   Enable end-to-end request logging with input/output hashes.
*   Use distributed tracing with identity correlation.
*   Store logs in write-once or append-only mediums.

## 4. Information Disclosure

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md#4-information-disclosure)

**Threat:** Unintended access to sensitive information in memory, logs, or vector data. **Mitigation:**

*   Apply PII/PHI redaction pipelines.
*   Scope memory persistence by session and user consent.
*   Encrypt all data-at-rest and in-transit.

## 5. Denial of Service (DoS)

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md#5-denial-of-service-dos)

**Threat:** Overwhelming the orchestrator or agent with excessive requests. **Mitigation:**

*   Apply rate limiting per user/session.
*   Use circuit breakers for agent services.
*   Auto-scale orchestration layer with load protection.

## 6. Elevation of Privilege

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md#6-elevation-of-privilege)

**Threat:** An agent or user gaining access to unauthorized functions or tools. **Mitigation:**

*   Enforce RBAC on registry lookups and MCP tool invocations.
*   Validate agent capability metadata before routing.
*   Apply policy evaluation before task execution.

* * *

## Threat Prioritization Matrix

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Threat-Model.md#threat-prioritization-matrix)

| Threat Category | Likelihood | Impact | Priority |
| --- | --- | --- | --- |
| Spoofing | Medium | High | High |
| Tampering | Medium | Medium | Medium |
| Repudiation | Low | Medium | Medium |
| Information Disclosure | High | High | Critical |
| Denial of Service | Medium | High | High |
| Elevation of Privilege | High | High | Critical |

* * *

For implementation guidance and control validation, refer to the [Security Architecture Guide](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/security/Multi-agent-security.md).

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Behaviors.md
---
Title: multi-agent-reference-architecture/docs/versioning/Behaviors.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Behaviors.md

Markdown Content:
# multi-agent-reference-architecture/docs/versioning/Behaviors.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Behaviors.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fversioning%2FBehaviors.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fversioning%2FBehaviors.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Behaviors.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Behaviors.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Behaviors.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
        *         Behaviors.md  
        *         Maturity.md  
        *         Recommendations.md  
        *         Strategies.md  
        *         Versioning.md  

    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[versioning](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/versioning)

/
# Behaviors.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: ViniciusSouza](https://avatars.githubusercontent.com/u/1587176?v=4&size=40)](https://github.com/ViniciusSouza)[ViniciusSouza](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=ViniciusSouza)

[docs: update versioning documentation for clarity and structure](https://github.com/microsoft/multi-agent-reference-architecture/commit/4651c178396351d4058c67dc35d03780493a585e)

failure

Nov 19, 2025

[4651c17](https://github.com/microsoft/multi-agent-reference-architecture/commit/4651c178396351d4058c67dc35d03780493a585e)·Nov 19, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/versioning/Behaviors.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/versioning/Behaviors.md)History

82 lines (63 loc) · 3.98 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[versioning](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/versioning)

/
# Behaviors.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

82 lines (63 loc) · 3.98 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/versioning/Behaviors.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Edit and raw actions

# Agent Versioning Behaviors

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Behaviors.md#agent-versioning-behaviors)

_Last updated: 2025-09-24_

**What makes agent versioning different**

To start with, we need to understand what makes agent versioning different. Versioning in traditional software (and machine learning systems) is predominantly deterministic. It is anchored in static codebases and predictable release cycles. Agentic AI, by contrast, introduces a new level of complexity. These agents are not just executing instructions; they are reasoning, adapting and evolving in response to dynamic environments. This shift requires a rethinking of how we define and manage versions. We need to be thinking about and planning for the following:

**Agent behavior**

Agentic agents’ behavior is affected through the model used and its version, the prompt and system context, and tool availability through model context protocol (MCP) calls. This introduces variability, and new versions may be required when developers continue to tweak the prompts for optimal responses. It is essential that, when versioning agents, you are comparing multiple versions side by side, ensuring a comparison to a measured baseline.

**Stateful and contextual behavior**

Agentic AI agents often maintain memory across interactions, enabling them to build context, learn user preferences and refine strategies over time. This state means that versioning must account for code and model changes as well as memory snapshots and contextual embeddings. A new version may behave differently, not because of a code change, but because of accumulated experience. It is important to remember that AI systems are non-deterministic, and the outputs can vary even with the same prompts.

**Autonomy and self-modification**

Unlike static models, agentic systems may modify their own behavior through reflection, planning or tool selection. This introduces the possibility of agents evolving independently of their original design. Versioning must capture not just what the agent was built to do, but what it has become through interaction. We also need to capture version changes to tool calls through MCP endpoints, as well as functions called from the function calling capabilities of the model.

**Tool and API dependencies**

Agentic agents often rely on external tools, APIs or plugins to complete tasks. These dependencies may change independently of the agent itself, which will create versioning challenges around compatibility, observability and rollback. A minor API update could significantly alter an agent’s behavior, even if the agent’s core logic remains unchanged.

**Multi-agent coordination**

In many enterprise scenarios, agents do not operate in isolation. Multi-agent systems collaborate, delegate and orchestrate tasks across a network of other agents. Versioning in this context must account for inter-agent dependencies and inter-agent communication, ensuring that updates to one agent do not break the behavior of the collective group of agents. We need to be thinking about whether all the agents for the solution are getting updated as a group or individually. We also need to consider which team in the organization owns the agents, if they are being shared across the enterprise. Will the new version of the shared agent interfere with other systems calling those agents?

**Behavioral drift and emergence**

Because agentic systems are non-deterministic and adaptive, their behavior can drift over time. This makes it difficult to define a “version” purely in terms of code or configuration. Instead, versioning must include behavioral baselines, test trajectories and performance metrics that reflect how the agent behaves in everyday activities. You need to include automated tests for evaluations, performance and comparison to baselines to identify any drift.

For reference:

*   Find the original article titled [Why versioning AI agents is the CIO's next big challenge](https://www.cio.com/article/4056453/why-versioning-ai-agents-is-the-cios-next-big-challenge.html) on CIO.com

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Maturity.md
---
Title: multi-agent-reference-architecture/docs/versioning/Maturity.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Maturity.md

Markdown Content:
# multi-agent-reference-architecture/docs/versioning/Maturity.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Maturity.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fversioning%2FMaturity.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fversioning%2FMaturity.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Maturity.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Maturity.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Maturity.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
        *         Behaviors.md  
        *         Maturity.md  
        *         Recommendations.md  
        *         Strategies.md  
        *         Versioning.md  

    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[versioning](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/versioning)

/
# Maturity.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/versioning/Maturity.md)

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/versioning/Maturity.md)History

44 lines (34 loc) · 3.35 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[versioning](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/versioning)

/
# Maturity.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

44 lines (34 loc) · 3.35 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/versioning/Maturity.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Edit and raw actions

# Agent Versioning Maturity Model

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Maturity.md#agent-versioning-maturity-model)

_Last updated: 2025-09-24_

Every organization will adapt as they continue to implement Agentic AI and the versioning practices will evolve through distinct stages of maturity. This model will help you assess where your customers are today and what capabilities are needed next to ensure safe, scalable and purpose-built agent lifecycle management.

| **Level** | **Stage** | **Characteristics** | **Risks** | **Next Steps** |
| --- | --- | --- | --- | --- |
| **1** | **Ad-Hoc** | Agents are deployed without formal versioning. Updates are manual and commonly undocumented. | High risk of regressions, compliance gaps, and lack of traceability. | Establish basic versioning policies and agent registries. |
| **2** | **Scripted** | Versioning is partially automated via scripts or through manual tagging. | Limited rollback capability and inconsistent metadata. | Introduce semantic versioning and behavioral snapshots. |
| **3** | **Managed** | CI/CD pipelines support agent versioning. Metadata, memory, and dependencies tracked. | Improved reliability, but limited support for behavioral drift or orchestration. | Integrate observability and governance guardrails. |
| **4** | **Autonomous Governance** | Agents participate in their own lifecycle management (e.g., self-versioning proposals). | Requires robust oversight to prevent unintended evolution. | Implement policy engines, human-in-the-loop controls, and risk-aware routing. |

As you use this model, assess your current practices across agent types and business units. Align versioning maturity with the criticality and autonomy of each agent. Advance through the model incrementally by investing in tooling, governance and cross-functional collaboration. Also realize that you may not need to get to the highest level in all your agentic solutions. Different teams and implementations may adhere to different levels of maturity, and you may decide going beyond level 3 doesn’t provide the business value. Therefore, getting to a level where agentic solutions need to have agents participating in their own lifecycle management may be reserved for select teams or implementations.

By following the maturity model guidance and practices consistently, your AI agents will move from "usually works" to "never breaks". When regressions occur, you'll instantly know where, why, and how to fix them with one-click rollbacks ready and waiting.

* * *

For reference:

*   Find the original article titled [Why versioning AI agents is the CIO's next big challenge](https://www.cio.com/article/4056453/why-versioning-ai-agents-is-the-cios-next-big-challenge.html) on CIO.com

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Recommendations.md
---
Title: multi-agent-reference-architecture/docs/versioning/Recommendations.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Recommendations.md

Markdown Content:
# multi-agent-reference-architecture/docs/versioning/Recommendations.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Recommendations.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fversioning%2FRecommendations.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fversioning%2FRecommendations.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Recommendations.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Recommendations.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Recommendations.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
        *         Behaviors.md  
        *         Maturity.md  
        *         Recommendations.md  
        *         Strategies.md  
        *         Versioning.md  

    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[versioning](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/versioning)

/
# Recommendations.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: ViniciusSouza](https://avatars.githubusercontent.com/u/1587176?v=4&size=40)](https://github.com/ViniciusSouza)[ViniciusSouza](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=ViniciusSouza)

[docs: update versioning documentation for clarity and structure](https://github.com/microsoft/multi-agent-reference-architecture/commit/4651c178396351d4058c67dc35d03780493a585e)

failure

Nov 19, 2025

[4651c17](https://github.com/microsoft/multi-agent-reference-architecture/commit/4651c178396351d4058c67dc35d03780493a585e)·Nov 19, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/versioning/Recommendations.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/versioning/Recommendations.md)History

100 lines (75 loc) · 4.23 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[versioning](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/versioning)

/
# Recommendations.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

100 lines (75 loc) · 4.23 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/versioning/Recommendations.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Edit and raw actions

# Agent Versioning Recommendations

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Recommendations.md#agent-versioning-recommendations)

_Last updated: 2025-09-25_

As Agentic AI agents become integral to enterprise operations, CIOs must lead the charge in establishing robust versioning practices that balance innovation with governance. I have listed below a set of strategic recommendations to guide CIOs in shaping agent versioning policies and activities:

1.   **Treat agent versioning as a first-class discipline**

    *   Elevate agent versioning to the same level of importance as software release management and model lifecycle governance.
    *   Establish dedicated policies and frameworks for agent versioning that span development, deployment, and retirement.
    *   Version everything, including training code, test cases, configuration, and dependencies together.

2.   **Define clear versioning boundaries**

    *   Clarify what constitutes a new version: changes in behavior or new features, memory, toolchain, or environment.
    *   Avoid ambiguous versioning by enforcing semantic versioning standards tailored to each agentic system.

3.   **Invest in agent registries and metadata management**

    *   Implement centralized registries to track agent versions, lineage, dependencies, and governance metadata.
    *   Ensure each version, and each agent, includes audit trails, approval records, and risk classifications.

4.   **Enable safe experimentation through forking and shadowing**

    *   Support parallel development of agent variants via branching and forking strategies.
    *   Use shadow agents to validate new behaviors in production environments without impacting outcomes.
    *   Perform unit tests systematically for targeted improvements and run integration tests regularly to maintain end-to-end integrity.

5.   **Build rollback-ready infrastructure**

    *   Maintain rollback snapshots that include behavioral logic, memory state, and tool configurations.
    *   Automate rollback protocols to ensure resilience in case of regressions or compliance violations.
    *   Establish rollback triggers and rules that include thresholds based on business and technical KPIs.

6.   **Align versioning with risk and compliance**

    *   Classify agent versions by risk level and apply version-aware guardrails.
    *   Ensure that high-risk agents undergo rigorous testing and human-in-the-loop oversight before deployment.

7.   **Monitor behavioral drift and performance across versions**

    *   Deploy observability pipelines to detect drift, regressions, and unexpected behaviors.
    *   Use telemetry to compare agent performance across versions and automate approvals using the collected metrics.
    *   Prevent log contamination by including the agent version in logs to attribute responses correctly.

8.   **Prepare for regulatory scrutiny**

    *   Align versioning practices with emerging AI regulations (e.g., the EU AI Act and industry-specific standards).
    *   Maintain documentation and behavioral baselines to demonstrate compliance and readiness.

9.   **Foster cross-functional collaboration**

    *   Engage stakeholders from engineering, compliance, product, and legal teams in versioning governance.
    *   Promote shared understanding of agent capabilities, risks, and lifecycle responsibilities.
    *   Embrace resilience and celebrate deployments, near misses, and continual learning.

10.   **Transition to your deployment environment**

    *   Deploy through a multi-layered environment strategy that includes a ring deployment model consisting of 
        *   an inner ring to test the deployment and behavior of the new version.
        *   a middle ring that includes trusted users to exercise the solution with real-world data and processes before releasing to all users.
        *   an outer ring that covers the full rollout with ongoing monitoring, continual testing, and comparisons to baseline functionality.

    *   Keep the previous deployment active for a defined period to support quick reverts or maintain automated rollback triggers for rapid redeployment if needed.

For reference:

*   [Why versioning AI agents is the CIO's next big challenge](https://www.cio.com/article/4056453/why-versioning-ai-agents-is-the-cios-next-big-challenge.html)

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Strategies.md
---
Title: multi-agent-reference-architecture/docs/versioning/Strategies.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Strategies.md

Markdown Content:
# multi-agent-reference-architecture/docs/versioning/Strategies.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Strategies.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fversioning%2FStrategies.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fversioning%2FStrategies.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Strategies.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Strategies.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Strategies.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
        *         Behaviors.md  
        *         Maturity.md  
        *         Recommendations.md  
        *         Strategies.md  
        *         Versioning.md  

    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[versioning](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/versioning)

/
# Strategies.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: ViniciusSouza](https://avatars.githubusercontent.com/u/1587176?v=4&size=40)](https://github.com/ViniciusSouza)[ViniciusSouza](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=ViniciusSouza)

[docs: update versioning documentation for clarity and structure](https://github.com/microsoft/multi-agent-reference-architecture/commit/4651c178396351d4058c67dc35d03780493a585e)

failure

Nov 19, 2025

[4651c17](https://github.com/microsoft/multi-agent-reference-architecture/commit/4651c178396351d4058c67dc35d03780493a585e)·Nov 19, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/versioning/Strategies.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/versioning/Strategies.md)History

39 lines (32 loc) · 2.03 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[versioning](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/versioning)

/
# Strategies.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

39 lines (32 loc) · 2.03 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/versioning/Strategies.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Edit and raw actions

# Versioning Strategies

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Strategies.md#versioning-strategies)

_Last updated: 2025-09-25_

Versioning agentic AI agents requires more than tagging releases with a version number. It requires a thoughtful approach to managing behavioral evolution, memory and orchestration logic. The strategies below help organizations ensure safe, traceable and scalable agent versioning.

*   **Immutable agents:** Freeze agents at deployment for auditability and rollback. Treat each deployed agent as immutable so behavior can be traced and reproduced exactly as observed, which is critical for regulated environments that demand reproducibility and auditability.
*   **Semantic versioning for agents:** Apply major/minor/patch logic to behavioral and architectural changes. This provides a consistent framework to communicate the scope and impact of changes, track compatibility with tools and their versions, and link each release to risk levels, test coverage and known limitations stored in an agent registry tied to the deployment pipeline.
*   **Forking and branching:** Create forks of agents for experimentation, A/B testing or domain-specific adaptations. This enables parallel development without disrupting production agents and allows segmentation for different customer groups or business units (for example, v1.1 enterprise versus v1.1 retail).
*   **Shadow agents:** Deploy new agent versions in shadow mode alongside production agents to observe behavior without affecting outcomes. This reduces risk by validating changes in a live environment and supports A/B testing as well as safety validation.
*   **Rollback protocols:** Establish a process to revert to a known-good state if a new version introduces regressions or compliance issues. Well-defined rollback plans ensure graceful degradation and recovery for continuity in business-critical solutions.

For reference:

*   [Why versioning AI agents is the CIO's next big challenge](https://www.cio.com/article/4056453/why-versioning-ai-agents-is-the-cios-next-big-challenge.html)

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Versioning.md
---
Title: multi-agent-reference-architecture/docs/versioning/Versioning.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Versioning.md

Markdown Content:
# multi-agent-reference-architecture/docs/versioning/Versioning.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Versioning.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fversioning%2FVersioning.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fversioning%2FVersioning.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Versioning.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Versioning.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Versioning.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
        *         Behaviors.md  
        *         Maturity.md  
        *         Recommendations.md  
        *         Strategies.md  
        *         Versioning.md  

    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[versioning](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/versioning)

/
# Versioning.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: ViniciusSouza](https://avatars.githubusercontent.com/u/1587176?v=4&size=40)](https://github.com/ViniciusSouza)[ViniciusSouza](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=ViniciusSouza)

[docs: update versioning documentation for clarity and structure](https://github.com/microsoft/multi-agent-reference-architecture/commit/4651c178396351d4058c67dc35d03780493a585e)

failure

Nov 19, 2025

[4651c17](https://github.com/microsoft/multi-agent-reference-architecture/commit/4651c178396351d4058c67dc35d03780493a585e)·Nov 19, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/versioning/Versioning.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/versioning/Versioning.md)History

47 lines (35 loc) · 2.02 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)
3.   /[versioning](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs/versioning)

/
# Versioning.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

47 lines (35 loc) · 2.02 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/versioning/Versioning.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Edit and raw actions

# Agent Versioning

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Versioning.md#agent-versioning)

_Last updated: 2025-09-24_

As artificial intelligence continues its rapid evolution, a new process has unfolded. The software development lifecycle now includes **experiment and build, evaluate and test, adapt, transition to the deployment environment, continue to test, version and repeat**. The repeat portion forces us to answer a crucial question: how do we version agentic AI agents?

Traditional software versioning strategies, anchored in static codebases and predictable release cycles, fall short when applied to agentic systems. These agents may learn from experience, update their internal models or reconfigure their toolchains in response to dynamic goals. Their behavior is shaped not only by code but by memory, context and interaction history. As a result, versioning an agent is no longer just about tracking code changes. It is about capturing the evolution of behavior, intent and capability. An AI implementation strategy is no longer optional but essential for organizations, and the most critical component of that strategy is a comprehensive approach to agent versioning and rollback capabilities. These systems act as safety nets, allowing organizations to revert quickly to stable versions when new deployments cause unforeseen issues.

These sections explore the emerging discipline of agent versioning—how to define, manage and govern the lifecycle of AI agents.

* * *

Continue to the following sections for more information:

*   Agent behaviors that affect versioning: [Agent Behaviors](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Behaviors.md)
*   Versioning strategies: [Versioning Strategies](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Strategies.md)
*   Agent versioning recommendations: [Agent Versioning Recommendations](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Recommendations.md)
*   Agent versioning maturity model: [Maturity Model](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/versioning/Maturity.md)

* * *

For reference:

*   Find the original article titled [Why versioning AI agents is the CIO's next big challenge](https://www.cio.com/article/4056453/why-versioning-ai-agents-is-the-cios-next-big-challenge.html) on CIO.com

* * *

{{ #include ../../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/Contributors.md
---
Title: multi-agent-reference-architecture/docs/Contributors.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/Contributors.md

Markdown Content:
*   
    *   
AI CODE CREATION

        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS

        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY

        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE

        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
    *   
BY COMPANY SIZE

        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE

        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY

        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
    *   
EXPLORE BY TOPIC

        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE

        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES

        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
    *   
COMMUNITY

        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS

        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES

        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
    *   
ENTERPRISE SOLUTIONS

        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS

        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

## Provide feedback

We read every piece of feedback, and take your input very seriously.

Include my email address so I can be contacted 

## Saved searches

## Use saved searches to filter your results more quickly

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2FContributors.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/Introduction.md
---
Title: multi-agent-reference-architecture/docs/Introduction.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/Introduction.md

Markdown Content:
# multi-agent-reference-architecture/docs/Introduction.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/Introduction.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2FIntroduction.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2FIntroduction.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/Introduction.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/Introduction.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/Introduction.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)

/
# Introduction.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

[![Image 1: howlowck](https://avatars.githubusercontent.com/u/338265?v=4&size=40)](https://github.com/howlowck)[howlowck](https://github.com/microsoft/multi-agent-reference-architecture/commits?author=howlowck)

[renamed md component to .hbs (handlebars)](https://github.com/microsoft/multi-agent-reference-architecture/commit/ada2d15cc79565ba6f852b7476724394c742abd6)

success

Jun 17, 2025

[ada2d15](https://github.com/microsoft/multi-agent-reference-architecture/commit/ada2d15cc79565ba6f852b7476724394c742abd6)·Jun 17, 2025

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/Introduction.md)

Open commit details

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/Introduction.md)History

47 lines (36 loc) · 5.18 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)

/
# Introduction.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

47 lines (36 loc) · 5.18 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/Introduction.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Outline

Edit and raw actions

# Introduction

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/Introduction.md#introduction)

_Last updated: 2025-05-16_

Generative AI is shifting rapidly from research to production, with enterprises seeking robust, maintainable and scalable solutions to solve complex problems. In this landscape, the design of multi-agent systems, where numerous specialized AI agents cooperate to solve problems, has become critically important: enables modularity, domain expertise, and agility, offering adaptability as business needs and AI capabilities evolve.

These systems reflect the natural structure of organizations: different roles, responsibilities, and domains mapped to individual or composite agents, each optimized for specific knowledge or workflows.

## Design Principles

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/Introduction.md#design-principles)

The following design principles are especially crucial for multi-agent systems, as identified through real-world implementations in large enterprises. These principles address challenges unique to environments where multiple agents interact, collaborate, and exchange information. Treat them as guiding foundations rather than rigid requirements:

> This repository is continuously maintained by contributors to provide the community with the most up-to-date guidance, grounded in real-world enterprise experience and aligned with the latest developments in multi-agent systems. We welcome your feedback, suggestions, and references to additional resources that could enrich this documentation. As we evolve this reference architecture, community input plays a vital role in shaping its relevance and impact.

| Name | Description |
| --- | --- |
| Separation of Concerns | In multi-agent systems, it’s essential that each agent has a distinct and well-defined responsibility. This clarity enables focused development, scalable deployment, reduced cross-cutting changes, and makes it possible for agents to encapsulate deep domain expertise. |
| Secure by Design | With multiple agents communicating and acting within the same ecosystem, robust security is paramount. This includes strict authentication, authorization, and policy enforcement for every agent interface. It’s also necessary to carefully manage sensitive data flows between agents, minimize data retention, and clearly define data handling practices to prevent unintended leakage or escalation of privilege. |
| Observability & Traceability | Multi-agent workflows generate complex, interdependent behaviors. Agents should be instrumented so their actions, data exchanges, and decisions can be traced end-to-end across the system using common identifiers and correlated metrics. This level of observability enables efficient troubleshooting, auditing, and deep understanding of system operations—far beyond what is required in single-agent scenarios. |
| Agent Registration & Lifecycle Governance | Agents should be explicitly registered, versioned, and validated before being included in production environment. Registration should capture agent capabilities, security posture, and lifecycle state to prevent duplication, control upgrades, and reduce risks from rogue or malfunctioning agents. |
| Failure Isolation & Graceful Degradation | Failures in one agent should not cascade to others. Consider fallback mechanisms, retries, or degraded modes of operation to ensure the workflow can continue, even in the presence of partial failures. |
| Context Management | Establish clear rules and policies regarding what context or conversational state is shared among agents and for how long. Carefully control context propagation to avoid privacy issues, data leakage, or logic confusion. |

* * *

{{ #include ../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md
---
Title: multi-agent-reference-architecture/docs/References.md at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md

Markdown Content:
# multi-agent-reference-architecture/docs/References.md at main · microsoft/multi-agent-reference-architecture · GitHub

[Skip to content](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#start-of-content)
## Navigation Menu

Toggle navigation

[](https://github.com/)

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2FReferences.md)

Appearance settings

*   
Platform

    *   
AI CODE CREATION
        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS
        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY
        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE
        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
Solutions

    *   
BY COMPANY SIZE
        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE
        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY
        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
Resources

    *   
EXPLORE BY TOPIC
        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE
        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES
        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
Open Source

    *   
COMMUNITY
        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS
        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES
        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
Enterprise

    *   
ENTERPRISE SOLUTIONS
        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS
        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

Search or jump to...

# Search code, repositories, users, issues, pull requests...

 Search  

Clear

[Search syntax tips](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax)

# Provide feedback

We read every piece of feedback, and take your input very seriously.

- [x] Include my email address so I can be contacted 

 Cancel  Submit feedback 

# Saved searches

## Use saved searches to filter your results more quickly

Name 

Query 

To see all available qualifiers, see our [documentation](https://docs.github.com/search-github/github-code-search/understanding-github-code-search-syntax).

 Cancel  Create saved search 

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2FReferences.md)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)

Appearance settings

Resetting focus

You signed in with another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md) to refresh your session.You signed out in another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md) to refresh your session.You switched accounts on another tab or window. [Reload](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md) to refresh your session.Dismiss alert

{{ message }}

[microsoft](https://github.com/microsoft)/**[multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture)**Public

*   [Notifications](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)You must be signed in to change notification settings
*   [Fork 57](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture)
*   [Star 197](https://github.com/login?return_to=%2Fmicrosoft%2Fmulti-agent-reference-architecture) 

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues 5](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests 0](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality 0](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

Additional navigation options

*   [Code](https://github.com/microsoft/multi-agent-reference-architecture)
*   [Issues](https://github.com/microsoft/multi-agent-reference-architecture/issues)
*   [Pull requests](https://github.com/microsoft/multi-agent-reference-architecture/pulls)
*   [Discussions](https://github.com/microsoft/multi-agent-reference-architecture/discussions)
*   [Actions](https://github.com/microsoft/multi-agent-reference-architecture/actions)
*   [Projects](https://github.com/microsoft/multi-agent-reference-architecture/projects)
*   [Models](https://github.com/microsoft/multi-agent-reference-architecture/models)
*   [Security and quality](https://github.com/microsoft/multi-agent-reference-architecture/security)
*   [Insights](https://github.com/microsoft/multi-agent-reference-architecture/pulse)

[](https://github.com/microsoft/multi-agent-reference-architecture)

## Collapse file tree

## Files

main

Search this repository(forward slash)forward slash/

*         .github  
*         .vscode  
*         components  
*         docs  
    *          agent-registry  
    *          agents-communication  
    *          building-blocks  
    *          context-engineering  
    *          design-options  
    *          evaluation  
    *          governance  
    *          memory  
    *          observability  
    *          reference-architecture  
    *          security  
    *          versioning  
    *        Contributors.md  
    *        Introduction.md  
    *        References.md  
    *        brainstorming.drawio.png  

*         scripts  
*       .gitignore  
*       .markdownlint.yaml  
*       .prettierrc  
*       CODE_OF_CONDUCT.md  
*       CONTRIBUTING.md  
*       LICENSE  
*       Makefile  
*       README.md  
*       SECURITY.md  
*       SUMMARY.md  
*       SUPPORT.md  
*       book.toml  

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)

/
# References.md

Copy path

Blame More file actions

Blame More file actions

## Latest commit

## History

[History](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/References.md)

[](https://github.com/microsoft/multi-agent-reference-architecture/commits/main/docs/References.md)History

95 lines (68 loc) · 6.48 KB

## Breadcrumbs

1.   [multi-agent-reference-architecture](https://github.com/microsoft/multi-agent-reference-architecture/tree/main)
2.   /[docs](https://github.com/microsoft/multi-agent-reference-architecture/tree/main/docs)

/
# References.md

Top

## File metadata and controls

*   Preview 
*   Code 
*   Blame 

95 lines (68 loc) · 6.48 KB

[Raw](https://github.com/microsoft/multi-agent-reference-architecture/raw/refs/heads/main/docs/References.md)

Copy raw file

Download raw file

You must be signed in to make or propose changes

More edit options

Outline

Edit and raw actions

# References

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#references)

_Last updated: 2025-06-30_

## Orchestration

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#orchestration)

*   [Semantic Kernel: Multi-agent Orchestration](https://devblogs.microsoft.com/semantic-kernel/semantic-kernel-multi-agent-orchestration/)

## Microsoft

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#microsoft)

*   [Microsoft Responsible AI Standard (v2)](https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/final/en-us/microsoft-brand/documents/Microsoft-Responsible-AI-Standard-General-Requirements.pdf?culture=en-us&country=us)
*   [Monitoring Generative AI applications](https://learn.microsoft.com/en-us/ai/playbook/technology-guidance/generative-ai/mlops-in-openai/monitoring/monitoring)
*   [AI Red Teaming agent](https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/ai-red-teaming-agent)
*   [Continuously evaluate system behavior](https://learn.microsoft.com/en-us/azure/ai-foundry/how-to/online-evaluation)
*   [Prompt Shields](https://learn.microsoft.com/en-us/azure/ai-services/content-safety/concepts/jailbreak-detection)
*   [Azure AI Content Safety](https://learn.microsoft.com/en-us/azure/ai-services/content-safety/overview)
*   [Multi-Agent Solution Accelerator](https://github.com/microsoft/Multi-Agent-Custom-Automation-Engine-Solution-Accelerator)
*   [Azure AI Foundry Playground](https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/concept-playgrounds)

## Open AI

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#open-ai)

*   [Monitoring Generative AI applications](https://learn.microsoft.com/en-us/ai/playbook/technology-guidance/generative-ai/mlops-in-openai/monitoring/monitoring)
*   [A practical guide to build agents](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf)

## Memory

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#memory)

*   [How Microsoft Copilot scales to millions of users with Azure Cosmos DB](https://devblogs.microsoft.com/cosmosdb/how-microsoft-copilot-scales-to-millions-of-users-with-azure-cosmos-db/)

## Observability

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#observability)

*   [What is OpenTelemetry?](https://opentelemetry.io/docs/what-is-opentelemetry/)
*   [Monitoring Generative AI applications](https://learn.microsoft.com/en-us/ai/playbook/technology-guidance/generative-ai/mlops-in-openai/monitoring/monitoring)
*   [OpenTelemetry – an open standard for collecting telemetry data.](https://opentelemetry.io/)
*   [Open Telemetry Signals Concepts](https://opentelemetry.io/docs/concepts/signals/)
*   [Observability defined by CNCF](https://www.cncf.io/blog/2024/06/25/your-guide-to-observability-engineering-in-2024/)
*   [Observability in Semantic Kernel](https://learn.microsoft.com/en-us/semantic-kernel/concepts/enterprise-readiness/observability/)
*   [What are evaluators? - Azure AI Foundry](https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/observability#what-are-evaluators)
*   [Agent Evaluation in 2025: Complete Guide](https://orq.ai/blog/agent-evaluation)
*   [AI Agent Observability and Evaluation](https://huggingface.co/learn/agents-course/bonus-unit2/what-is-agent-observability-and-evaluation)

## Evaluation

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#evaluation)

*   [Evaluating Multi-Agent Systems](https://arize.com/docs/phoenix/learn/evaluating-multi-agent-systems)
*   [LLM Evaluation](https://langfuse.com/docs/scores/overview)
*   [Agent evaluators](https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/evaluation-evaluators/agent-evaluators)
*   [ToolCallAccuracyEvaluator (Microsoft / .NET)](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.ai.evaluation.quality.toolcallaccuracyevaluator?view=net-9.0-pp)

## Architecture design

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#architecture-design)

*   [Monolith First by Martin Fowler](https://martinfowler.com/bliki/MonolithFirst.html)
*   [Microservices for Greenfield?](https://samnewman.io/blog/2015/04/07/microservices-for-greenfield/)
*   [The Onion Architecture](https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/)
*   [Microservices Guide](https://martinfowler.com/microservices/)
*   [Microservices Patterns](https://microservices.io/patterns/index.html)
*   [Agentic Services](https://www.anthropic.com/engineering/building-effective-agents)

## Communication Patterns & Protocols

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#communication-patterns--protocols)

### Request-based

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#request-based)

*   [Asynchronous Request-Reply pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/async-request-reply)
*   [A Survey of Agent Interoperability Protocols: Model Context Protocol (MCP), Agent Communication Protocol (ACP), Agent-to-Agent Protocol (A2A), and Agent Network Protocol (ANP)](https://arxiv.org/html/2505.02279v1)
*   [Model Context Protocol (MCP)](https://modelcontextprotocol.io/introduction)
*   [Unleash the Power of Model Context Protocol](https://techcommunity.microsoft.com/blog/educatordeveloperblog/unleashing-the-power-of-model-context-protocol-mcp-a-game-changer-in-ai-integrat/4397564)
*   [Agent-to-Agent Protocol (A2A)](https://a2aprotocol.ai/)
*   [Google's Public A2A Agent Registry](https://a2astore.co/)
*   [Semantic kernel A2A integration](https://devblogs.microsoft.com/foundry/semantic-kernel-a2a-integration/)
*   [A2A Agent Card Specification](https://google.github.io/A2A/specification/#55-agentcard-object-structure)
*   [Agent Network Protocol (ANP)](https://agent-network-protocol.com/)
*   [Agent Communication Protocol (ACP)](https://agentcommunicationprotocol.dev/introduction/welcome)
*   [ACP Agent Detail Specification](https://agentcommunicationprotocol.dev/core-concepts/agent-detail)
*   [ACP Agent Detail Spec](https://agentcommunicationprotocol.dev/core-concepts/agent-detail#schema-metadata)
*   [ACP Documentation on Agent Registry](https://agentcommunicationprotocol.dev/core-concepts/agent-discovery#registry-based-discovery)

### Message-driven

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#message-driven)

*   [Choose between Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)
*   [A Distributed State of Mind: Event-Driven Multi-Agent Systems](https://www.confluent.io/blog/event-driven-multi-agent-systems)

## Context Engineering

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#context-engineering)

*   [OpenAI Function Calling Guide](https://platform.openai.com/docs/guides/function-calling?api-mode=chat)

*   [Semantic Kernel Decisions: Context-based function selection](https://github.com/markwallace-microsoft/semantic-kernel/blob/main/docs/decisions/0072-context-based-function-selection.md)

*   [Introduction to semantic cache](https://learn.microsoft.com/en-us/azure/cosmos-db/gen-ai/semantic-cache)

*   [Semantic ranking in Azure AI Search](https://learn.microsoft.com/en-us/azure/search/semantic-search-overview)

*   [Semantic Kernel: Make plugins AI-friendly](https://learn.microsoft.com/en-us/semantic-kernel/concepts/plugins/?pivots=programming-language-python#make-plugins-ai-friendly)

## Versioning

[](https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/References.md#versioning)

*   [Why versioning AI agents is the CIO's next big challenge](https://www.cio.com/article/4056453/why-versioning-ai-agents-is-the-cios-next-big-challenge.html)

* * *

{{ #include ../components/discuss-button.hbs }}

## Footer

[](https://github.com/) © 2026 GitHub,Inc. 

### Footer navigation

*   [Terms](https://docs.github.com/site-policy/github-terms/github-terms-of-service)
*   [Privacy](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement)
*   [Security](https://github.com/security)
*   [Status](https://www.githubstatus.com/)
*   [Community](https://github.community/)
*   [Docs](https://docs.github.com/)
*   [Contact](https://support.github.com/?tags=dotcom-footer)
*    Manage cookies 
*    Do not share my personal information 

 You can’t perform that action at this time.




# SOURCE: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/brainstorming.drawio.png
---
Title: multi-agent-reference-architecture/docs/brainstorming.drawio.png at main · microsoft/multi-agent-reference-architecture

URL Source: https://github.com/microsoft/multi-agent-reference-architecture/blob/main/docs/brainstorming.drawio.png

Markdown Content:
*   
    *   
AI CODE CREATION

        *   [GitHub Copilot Write better code with AI](https://github.com/features/copilot)
        *   [GitHub Spark Build and deploy intelligent apps](https://github.com/features/spark)
        *   [GitHub Models Manage and compare prompts](https://github.com/features/models)
        *   [MCP Registry New Integrate external tools](https://github.com/mcp)

    *   
DEVELOPER WORKFLOWS

        *   [Actions Automate any workflow](https://github.com/features/actions)
        *   [Codespaces Instant dev environments](https://github.com/features/codespaces)
        *   [Issues Plan and track work](https://github.com/features/issues)
        *   [Code Review Manage code changes](https://github.com/features/code-review)

    *   
APPLICATION SECURITY

        *   [GitHub Advanced Security Find and fix vulnerabilities](https://github.com/security/advanced-security)
        *   [Code security Secure your code as you build](https://github.com/security/advanced-security/code-security)
        *   [Secret protection Stop leaks before they start](https://github.com/security/advanced-security/secret-protection)

    *   
EXPLORE

        *   [Why GitHub](https://github.com/why-github)
        *   [Documentation](https://docs.github.com/)
        *   [Blog](https://github.blog/)
        *   [Changelog](https://github.blog/changelog)
        *   [Marketplace](https://github.com/marketplace)

[View all features](https://github.com/features)

*   
    *   
BY COMPANY SIZE

        *   [Enterprises](https://github.com/enterprise)
        *   [Small and medium teams](https://github.com/team)
        *   [Startups](https://github.com/enterprise/startups)
        *   [Nonprofits](https://github.com/solutions/industry/nonprofits)

    *   
BY USE CASE

        *   [App Modernization](https://github.com/solutions/use-case/app-modernization)
        *   [DevSecOps](https://github.com/solutions/use-case/devsecops)
        *   [DevOps](https://github.com/solutions/use-case/devops)
        *   [CI/CD](https://github.com/solutions/use-case/ci-cd)
        *   [View all use cases](https://github.com/solutions/use-case)

    *   
BY INDUSTRY

        *   [Healthcare](https://github.com/solutions/industry/healthcare)
        *   [Financial services](https://github.com/solutions/industry/financial-services)
        *   [Manufacturing](https://github.com/solutions/industry/manufacturing)
        *   [Government](https://github.com/solutions/industry/government)
        *   [View all industries](https://github.com/solutions/industry)

[View all solutions](https://github.com/solutions)

*   
    *   
EXPLORE BY TOPIC

        *   [AI](https://github.com/resources/articles?topic=ai)
        *   [Software Development](https://github.com/resources/articles?topic=software-development)
        *   [DevOps](https://github.com/resources/articles?topic=devops)
        *   [Security](https://github.com/resources/articles?topic=security)
        *   [View all topics](https://github.com/resources/articles)

    *   
EXPLORE BY TYPE

        *   [Customer stories](https://github.com/customer-stories)
        *   [Events & webinars](https://github.com/resources/events)
        *   [Ebooks & reports](https://github.com/resources/whitepapers)
        *   [Business insights](https://github.com/solutions/executive-insights)
        *   [GitHub Skills](https://skills.github.com/)

    *   
SUPPORT & SERVICES

        *   [Documentation](https://docs.github.com/)
        *   [Customer support](https://support.github.com/)
        *   [Community forum](https://github.com/orgs/community/discussions)
        *   [Trust center](https://github.com/trust-center)
        *   [Partners](https://github.com/partners)

[View all resources](https://github.com/resources)

*   
    *   
COMMUNITY

        *   [GitHub Sponsors Fund open source developers](https://github.com/sponsors)

    *   
PROGRAMS

        *   [Security Lab](https://securitylab.github.com/)
        *   [Maintainer Community](https://maintainers.github.com/)
        *   [Accelerator](https://github.com/accelerator)
        *   [GitHub Stars](https://stars.github.com/)
        *   [Archive Program](https://archiveprogram.github.com/)

    *   
REPOSITORIES

        *   [Topics](https://github.com/topics)
        *   [Trending](https://github.com/trending)
        *   [Collections](https://github.com/collections)

*   
    *   
ENTERPRISE SOLUTIONS

        *   [Enterprise platform AI-powered developer platform](https://github.com/enterprise)

    *   
AVAILABLE ADD-ONS

        *   [GitHub Advanced Security Enterprise-grade security features](https://github.com/security/advanced-security)
        *   [Copilot for Business Enterprise-grade AI features](https://github.com/features/copilot/copilot-business)
        *   [Premium Support Enterprise-grade 24/7 support](https://github.com/premium-support)

*   [Pricing](https://github.com/pricing)

## Provide feedback

We read every piece of feedback, and take your input very seriously.

Include my email address so I can be contacted 

## Saved searches

## Use saved searches to filter your results more quickly

[Sign in](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fmicrosoft%2Fmulti-agent-reference-architecture%2Fblob%2Fmain%2Fdocs%2Fbrainstorming.drawio.png)

[Sign up](https://github.com/signup?ref_cta=Sign+up&ref_loc=header+logged+out&ref_page=%2F%3Cuser-name%3E%2F%3Crepo-name%3E%2Fblob%2Fshow&source=header-repo&source_repo=microsoft%2Fmulti-agent-reference-architecture)



