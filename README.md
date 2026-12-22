# RAGQRAG: Quantum-Enhanced Retrieval-Augmented Generation

Welcome to the repository for **RAGQRAG**, a research framework comparing vector retrieval, a knowledge graph and a plain LLM for question answering, with an audited study of quantum circuits for syntactic ambiguity.

**Live site: [ragqrag.anirudhr.tech](https://ragqrag.anirudhr.tech)** · More demos at [anirudhr.tech](https://anirudhr.tech) · Research and CV at [anirudhr.me](https://anirudhr.me)

## 🌐 The site (archive edition)
The live query service has been retired: its MongoDB and Neo4j databases are no longer maintained. The static site in [`site/`](site/), live at [ragqrag.anirudhr.tech](https://ragqrag.anirudhr.tech), documents the system instead. It covers:
- an interactive walkthrough of the plain-LLM, vector, knowledge-graph and QRAG pipelines;
- what the deployed app did, step by step;
- the human-rated results of the two published papers;
- the quantum study, with an ambiguity-class explorer and an entanglement ablation toggle (the accuracy figures were withdrawn after an audit);
- the papers and the code.

Preview it locally with `python -m http.server -d site`.

## 🏗️ Project Structure
The repository is designed as a unified workspace containing both the user interface and the core processing engine. 

* **`ragqrag-frontend/`**: The user-facing application. Built with Node.js, Vite, and TypeScript, this module handles query inputs, visualizes results, and provides the interactive dashboard for the framework.
* **`site/`**: The static archive site at ragqrag.anirudhr.tech (HTML, CSS and JS, no build step).
* **`ragqrag-backend/`**: The computational engine. Built in Python, this module manages the classical RAG pipelines, interfaces with the quantum RAG components, and exposes the REST APIs consumed by the frontend.

## ⚙️ CI/CD & Automation
To maintain high availability and streamline development, this project utilizes automated **CI/CD (Continuous Integration / Continuous Deployment)** workflows. 

Code changes are automatically built, vetted, and pushed directly to the Azure infrastructure. This pipeline kept the Azure deployment updated with the latest stable commits from the repository without requiring manual server interventions.