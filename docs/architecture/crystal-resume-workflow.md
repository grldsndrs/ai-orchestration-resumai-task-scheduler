# Crystal Resume Generation & Gauntlet Workflow

This document outlines the step-by-step procedure from RAG to a Contextualized Resume, illustrating the interaction between the Recruiter (builder), the Engineering Manager/Adversary (critic), and the Human-in-the-loop.

## Step 1: Baseline Resume Generation (The Recruiter)
* **Trigger:** Initial contact, field, discipline, or Job Description (JD) is known.
* **Input:** RAG Context (Execution/Applied/eRAG silos), Job Description / Target Field.
* **Role:** The Recruiter (with an eye for storytelling).
* **Action:** The system preps a **baseline resume**. At this stage, Market Forensics are **not** used. The Recruiter goes through the resume schema and fills it up with *all* relevant details from the RAG that match the target field.

## Step 2: Contextual Targeting (The Recruiter)
* **Trigger:** Market Forensics become available.
* **Input:** Baseline Resume, Market Forensics.
* **Role:** The Recruiter.
* **Action:** The Recruiter edits the baseline resume with an eye toward the target position, heavily utilizing the Market Forensics to tailor the narrative and highlight specific strengths. This produces the initial draft (Crystal Version 1.0).

## Step 3: The Gauntlet (The Engineering Manager / Adversary)
* **Trigger:** Crystal Version 1.0 is produced.
* **Input:** Crystal Version 1.0, Job Description, RAG Context.
* **Role:** The Engineering Manager (Adversary/Critic).
* **Action:** The Adversary evaluates the materials against the JD constraints. 
  * They check if the generated `crystalBullet` aligns with the PAR (Problem -> Action -> Result) formula.
  * **Crucial Rule:** The Adversary must *not* aggressively or outright reject bullets that lack quantitative metrics or use subjective filler phrases. Instead, they must point out these gaps in the `gapCritique`.
  * *Reasoning:* Initial supporting materials may naturally lack external metrics. Pointing them out allows the human-in-the-loop to fill these gaps later.

## Step 4: Human-in-the-Loop Iteration (Round 2)
* **Trigger:** Adversary produces the Gauntlet Damage Report / Gap Critique.
* **Role:** The User (Candidate).
* **Action:** The user reviews Crystal Version 1.0 along with the Adversary's critiques. The user makes edits, adds missing external metrics, and provides comments.
* **Next Round:** The user submits these additions and comments back to the Recruiter for Round 2. The Recruiter integrates the feedback to produce a refined Crystal Version 2.0.
