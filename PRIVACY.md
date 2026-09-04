# Privacy Policy

**Effective Date:** 2026-09-04  
**Last Updated:** 2026-09-04

## Data Ffiduciary

Sadhan ("Platform") is a career platform that processes personal data as a data fiduciary under the Digital Personal Data Protection Act, 2023 (DPDP Act).

## Data We Collect

### Personal Information
- User account details (name, email address)
- Resume and profile information
- Job application data and history

### Technical Information
- AI API keys (encrypted and user-scoped)
- Compute runner configurations
- Usage analytics and system logs

## How We Store Your Data

### Primary Storage
- All data is stored in **Supabase PostgreSQL** hosted on an **India-based virtual machine**
- Data is processed and stored within Indian jurisdiction

### AI Key Security
- All AI API keys are encrypted using **AES-256-GCM** encryption
- Keys are **user-scoped** and never exposed to the platform
- The platform cannot access your AI keys in plaintext

### Compute Runners
- Compute runners execute on **your own machine**
- The platform only orchestrates tasks, not executes them
- Your code and data remain on your infrastructure

## Your Rights (DPDP Act Compliance)

### Right to Access
You may request a copy of all personal data we hold about you.

### Right to Erasure
You may request deletion of your account and all associated data. See [Account Deletion](#account-deletion) below.

### Right to Data Portability
You may request your data in a structured, machine-readable format.

### Right to Grievance Redressal
You may raise concerns about data processing through our contact channels.

## Account Deletion

To request account deletion, you can:
- Use the account settings page to initiate deletion
- Contact us directly

Upon deletion, we will remove:
- All resumes and profile data
- All job applications and history
- All AI settings and configurations
- All compute runner configurations
- All associated metadata and logs

## Data Retention

- Active account data is retained while your account remains active
- Upon account deletion, data is permanently removed within **30 days**
- System logs are retained for **90 days** for security and debugging purposes
- Encrypted AI keys are immediately inaccessible upon deletion

## Consent

We process your data based on:
- **Explicit consent** for AI feature processing
- **Contractual necessity** for core platform functionality
- **Legal obligations** where required by law

You may withdraw consent for AI processing at any time through the settings page.

## Children's Data

Our platform is not intended for users under 18 years of age. We do not knowingly collect data from minors.

## Changes to This Policy

We may update this policy periodically. Continued use of the platform constitutes acceptance of the updated policy.

## Contact Information

For privacy-related inquiries or to exercise your rights:

**Email:** privacy@sadhan.dev  
**Data Protection Officer:** dpo@sadhan.dev

For grievances or complaints, you may also contact the Data Protection Board of India once established under the DPDP Act.

## Security Measures

- Encryption at rest (AES-256) and in transit (TLS 1.3)
- Row-level security policies on all database tables
- Authentication and authorization on all data access
- Regular security audits and penetration testing

---

*This privacy policy is compliant with the Digital Personal Data Protection Act, 2023 (DPDP Act) and applicable Indian data protection regulations.*
