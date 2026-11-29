# Product Requirements Document — EAN MVP
**Version:** 0.1.0 | **Status:** Draft for human review | **Owner:** Eramarindo Corporation
**Domain:** eracademic.id | **Pilot:** 25 institutions

## Product summary
EAN is an academic identity and collaboration platform for educators, lecturers, researchers, students, academic staff, and verified education institutions in Indonesia. MVP establishes institutional onboarding, academic profiles, and evidence-based verification workflows. Email uses a managed provider; EAN will not operate its own mail-transfer infrastructure.

## Goals
1. Consistent academic accounts and profiles.
2. Institution onboarding and controlled membership.
3. Evidence-based academic verification requests.
4. Institutional operations and verification dashboards.
5. Secure, auditable data foundation.
6. Integration boundaries for managed email, LMS, storage, and research.

## Non-goals
No replacement of government registries/accreditation bodies; no degree or licence issuance; no Gmail-equivalent mail stack; no restricted-system scraping; no public mass registration; no payments; no AI-only high-impact credential decisions.

## Personas
Academic member; institution administrator; verification officer; platform operator; auditor/compliance officer.

## MVP requirements
Responsive dashboard and institution directory; academic profile and membership model; verification request submission/status; evidence metadata with files in private storage; role-aware navigation and server-side authorization design; audit events; health endpoint; environment separation; managed email adapter boundary; Server-side authorization and least-privilege PostgreSQL grants on every application table.

## Verification policy
Identity and academic verification are separate states. Each claim records source, evidence type, reviewer, decision time, and recheck/expiry rule. Automated matching may assist but cannot make final adverse/high-impact decisions without human review. Users need correction and appeal paths. An EAN account alone is not proof of a degree, licence, employment, or accreditation.

## User journeys
Member registers and creates profile → selects institution and submits evidence → reviewer assesses source/evidence → member receives status and may appeal. Institution onboarding requires legal identity and public-source validation.

## Dashboard
Overview; Academic Members; Institutions; Verification Queue; Credentials; Integrations; Security & Audit; Settings.

## Acceptance criteria
Responsive rendering; demo data labeled; health endpoint returns HTTP 200 JSON; migration creates tables/indexes/triggers in disposable Neon PostgreSQL DB; no server secret in client bundle; no cross-user access; reviewer actions disabled until trusted authorization exists; production blocked pending human approval.

## Pilot metrics
Invitation-only pilot across 25 eligible institutions. Measure onboarding completion, activation, verification turnaround, evidence completeness, support volume, availability, incidents, mailbox success after integration, and cost per active account/institution.

## Dependencies
Legal/domain clearance; managed email vendor and data residency review; OIDC/MFA selection; evidence standards and source agreements; retention/privacy policy; 25 pilot partners; staged funding approval.
