# EAN Release Approval Checklist
## Development → Staging
- [ ] Product owner accepts PRD scope.
- [ ] Architecture and database migration reviewed.
- [ ] RLS and authorization review complete.
- [ ] Unit/integration tests and build pass.
- [ ] Dependency and secret scans pass.
- [ ] Accessibility and responsive checks pass.
- [ ] Staging uses synthetic or approved pilot data.
- [ ] Email provider remains sandboxed until vendor approval.

## Staging → Production — BLOCKED pending explicit approval
- [ ] Legal/privacy and Indonesian PSE/PDP applicability assessed.
- [ ] Domain ownership and DNS authorization confirmed.
- [ ] Managed mailbox vendor and DPA approved.
- [ ] SPF/DKIM/DMARC and deliverability tests pass.
- [ ] Penetration test and remediation accepted.
- [ ] Backup restore and incident response tested.
- [ ] 25-institution pilot acceptance signed.
- [ ] Financial tranche approved.
- [ ] Product owner explicitly approves production release.
- [ ] Rollback plan confirmed by deployment owner.
