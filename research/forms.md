# Cyber insurance application research (2026-12-16)

Per-form records: forms.json. Master question bank: question_bank.json. Wording in JSON is abbreviated, not verbatim. Local PDF copies in ../forms-private/ (public carrier/broker PDFs only).

## Stats

{
 "forms_transcribed": 18,
 "carriers_with_forms": 11,
 "fields_total": 225,
 "fields_asked_by_2plus_carriers": 87,
 "pct_overlap_2plus": 38.7,
 "fields_asked_by_3plus_carriers": 47,
 "pct_overlap_3plus": 20.9,
 "single_carrier_fields": 138
}

## Forms found and transcribed

| Carrier | Form | No. / edition | Kind | Access | Pages | AcroForm | URL |
|---|---|---|---|---|---|---|---|
| Coalition | Coalition Cyber Policy Application (US) | CYUSP-00NA-1022-01 / 10/22 (file label 202302) | new_business | public | 6 | True | https://cdn.intelligencebank.com/us/share/NMXD/DX90l/Xo8rX/original/Coalition-Cyber-USA-NEWAPP-COMBINED-202302 |
| Chubb (ACE American) | Chubb Cyber Enterprise Risk Management Policy - Cyber and Privacy Insurance Short Form Application | PF-48163 / 10/16 | new_business | public | 7 | True | https://chubb.com/us/asset/smallbusiness/cyber-erm--new-business-application-small-business-pf-48163.pdf |
| Travelers | CyberRisk Application (long form) | CYB-14102 / 01-19 | new_business | public | 5 | True | https://asset.trvstatic.com/download/assets/cyb-14102.pdf/be54e56263c911ee9821de2badfa5774 |
| Travelers | CyberRisk Short Form Application | CYB-14103 / 01-19 | new_business | public | 3 | True | https://asset.trvstatic.com/download/assets/cyb-14103.pdf/bfaccd3063c911ee82fddeb19c93b21f |
| Travelers | CyberRisk Short Form Renewal Application | CYB-14203 / Rev. 03-19 | renewal | public | 3 | True | https://asset.trvstatic.com/download/assets/cyb-14203.pdf/ae74d9ea63c911eea2fad22664723407 |
| Travelers | Multi-Factor Authentication Supplement | CYB-14306 / Rev. 03-23 | supplemental_mfa | public | 3 | True | https://asset.trvstatic.com/download/assets/cyb-14306.pdf/b75b6ef263c911eebdf746949fd95a9b |
| Beazley | Cyber Insurance Application (revenue below $250M) | F00863 / 04/2023 | new_business | public | 7 | True | https://www.beazley.com/globalassets/product-documents/application/beazley_cyber_insurance_application_below_250m.pdf |
| Beazley | Beazley Breach Response Short Form Application | F00659 / 11/2017 | new_business | public | 5 | True | https://prod.dxp.beazley.com/globalassets/product-documents/application/beazley-bbr-shortform-application.pdf |
| At-Bay | Cyber Insurance Application | AB-CYB-APP / 06/2026 | new_business | public | 15 | True | https://www.at-bay.com/wp-content/uploads/2023/09/AB-CYB-APP-_-Cyber-Insurance-Application-_-Ed.06.2026-.pdf |
| At-Bay | Cyber Ransomware Supplemental Application (for >$100M revenue accounts) | AB-CYB-RSA / 06/2026 | supplemental_ransomware | public | 9 | True | https://www.at-bay.com/applications/cyber-ransomware-supplemental-for-100m-revenue-accounts/ab-cyb-rws-_-ransomware-supplemental-application/ |
| Corvus (Travelers) | Smart Cyber Insurance Application | Version 3.2 / 09/2024 | new_business | public | 6 | True | https://help.corvusinsurance.com/hubfs/Corvus%20Smart%20Cyber%20Application.pdf |
| Corvus (Travelers) | Ransomware Supplemental Application | (none shown) / 07/31/22 per filename (PDF copy via Alliant) | supplemental_ransomware | public (broker-hosted copy) | 7 | True | https://alliant.com/media/3anac2cr/corvus-ransomware-supplemental-application_-073122.pdf |
| The Hartford | CyberChoice Premier Application (Lower Revenue) | CB 00 H027 01 0618 / 06/2018 | new_business | public (Hartford-hosted cloudinary CDN, no AcroForm) | 5 | False | https://hig-res.cloudinary.com/image/upload/cyber_choice_application_short.pdf |
| The Hartford | CyberChoice Supplemental Ransomware Application | (not shown) / unknown | supplemental_ransomware | public (Hartford-hosted) | 2 | True | https://hig-res.cloudinary.com/image/upload/ransomware_supplemental_application.pdf |
| Tokio Marine HCC | TechGuard Cyber Liability Insurance Renewal Application | TEO-RNA / 5.2020 | renewal | public | 12 | True | https://www.tmhcc.com/en-us/-/media/TMHCC/Cyber-and-Professional-Lines-Group/Tech-and-Cyber/TechGuard_Renewal-Application_712020.pdf |
| RT Specialty (multi-carrier Connector portal) | Connector Cyber Liability Application (small business up to $100M revenue) | Version 1.12 / 08/2025 | new_business | public PDF; quoting portal is agent-only | 6 | True | https://rtspecialty.com/wp-content/uploads/2025/09/RT-Connector-Cyber-Application-v1.12.pdf |
| Arch | Application for Arch NetSafe 2.0 (Network Security & Privacy, Tech E&O, Media) | 00 NPL0151 00 07 16 / 07/16 | new_business | public | 11 | True | https://insurance.archgroup.com/wp-content/uploads/sites/2/00NPL0151000716_Branded-CN-002.pdf |
| CNA | Confidential Application for CNA Data Breach and Privacy Event Expense Insurance | (not shown) / unknown (legacy) | new_business | public (cna.com) | 4 | None | https://www.cna.com/web/wcm/connect/46a07069-7aee-4721-a8bf-ebf3759e89ac/SmallBizAppDataBreach_CNA.pdf?fid |

AcroForm field names were NOT extracted (no pypdf/qpdf/pdftk installed; only pdfinfo/pdftotext). pdfinfo flagged AcroForm presence only. The AIG PDF is XFA (needs Adobe Reader) and could not be read.

## Found but not transcribed (URLs from search results; contents unread unless stated)

- Travelers: long renewal CYB-14202, community-association CYB-14104/14204, social engineering supplements CYB-14301/14302, healthcare CYB-14303, payment card CYB-14304, employed lawyers CYB-14305 (all at https://www.travelers.com/business-insurance/professional-liability-insurance/apps-forms/cyberrisk).
- Beazley: renewal https://www.beazley.com/globalassets/product-documents/application/beazley-bbr-renewal-application-form.pdf ; above $250M ; long form sub $20M https://beazley.com/globalassets/product-documents/app-form/beazley-cyber-insurance-application-long-sub-20m.pdf ; Canada BBR small business online flow https://forms.beazley.com/en-ca/products/small-business-solutions-canada-english/bbr-cyber-small-businesses (US small business flow believed myBeazley broker portal, unverified).
- Coalition: 2019 renewal https://files.thecoalition.com/Application/Coalition-Cyber-and-Tech-Errors-Omissions-Renewal-030519.pdf ; 2022 questionnaire (calsurance copy) ; signature bundle https://cdn.intelligencebank.com/us/share/NMXD/VY784/XozLY/original/Signature+bundle+-+fillable+pdf
- Hartford: CyberChoice Secure new business, CyberChoice Application (hig-res.cloudinary.com/image/upload/cyberchoice_secure_new_business_application.pdf, cyber_choice_application.pdf); agent mailbox on product page (spelling looked wrong, unverified).
- Philadelphia Insurance (PHLY): state-specific new business and renewal apps, e.g. https://www.phly.com/Files/New%20Business%20-%20Cyber%20-%20MT36-10579.pdf , https://claims.phly.com/Files/New%20Business%20-%20Cyber%20-%20NY36-9148.pdf (my fetch of the OR36-10580 URL returned 404; Montana/NY URLs untested). Product page https://www.phly.com/mpldivision/managementliability/cybersecurity ; new-business phone 800.873.4552 per product page.
- AIG US: https://www.aig.com/content/dam/aig/america-canada/us/documents/business/cyber/aig-uk-cyber-insurance-application.pdf is XFA, 1 page placeholder, unreadable without Adobe Reader. AIG ransomware supplemental (docx) https://orgn-aigsg1.dmp.aig.com/content/dam/aig/apac/singapore/documents/forms/ransomware-supplemental-questionnaire.docx (Singapore).
- Tokio Marine HCC: Aug 2025 TechGuard renewal https://www.tmhcc.com/en-us/-/media/project/tokio-marine/tmhcc-us/documents/cplg_teorna-082025.pdf (fetch blocked from my curl; not read), NetGuard Plus renewal ngprna-92024.pdf.
- AXIS (not on brief): small business Cyber/Tech MPL app https://www.axiscapital.com/docs/default-source/resources/axis-1012985-0623-axis-cyber-technology-mpl-application-for-small-business-7-20-23102cf8d16c28485aab411be518212fa0.pdf ; ransomware supplemental https://www.axiscapital.com/docs/default-source/default-document-library/axis-1012729-0122.pdf
- CFC (not on brief): https://www.cfc.com/media/4556/cyber_combined_application_us_v25.pdf (blocked from my fetches).
- Admiral ransomware supplemental 182APP0323: https://admiralins.com/wp-content/uploads/dlm_uploads/2023/03/Ransomware-Supplemental-Application-182APP0323.pdf ; SC procurement 'Ransomware Application F00765 08/2020' https://procurement.sc.gov/files/attach/Ransomware%20Application%20-%20F00765%20082020ed%20-%20v6%20%28encrypted%29.pdf ; Corvus ransomware (Alliant copy, transcribed) .
- IAPP list of sample cyber applications: https://iapp.org/resources/article/sample-cyberinsurance-applications ; Indiana state toolkit of underwriting security-control questions: https://www.in.gov/cybersecurity/education/cyber-law-and-insurance/cyber-insurance-toolkit/underwriting-security-controls-questions-resources/
- ACORD: no ACORD cyber/privacy application PDF found (search surfaced only ACORD's cyber data standard with Aon/Beazley, 2018). ACORD 140 is a property form. Treat 'ACORD cyber app' as not existing publicly; unverified.

## Carriers with NO findable form (need direct request)

Verified contact routes (from search results of carrier pages; re-check before use):

- Cowbell (Prime 100/250): online quote flow only, no PDF. Agency registration https://cowbell.insure/for-agencies ; older post lists agencies@cowbellcyber.ai (unverified current). Also reachable via Amwins Professional Lines Portal, Talage, Smart Choice, First Connect.
- Hiscox US cyber: wholesaler-only (no retail appointments); online quote via wholesaler portal. https://www.hiscox.com/partner-agent/cyber ; regional broker contacts hiscoxbroker.com/contact-us/ ; GEICO referral line (800) 841-1621 is consumer-facing only. No US PDF application found (UK CyberClear proposal exists but is UK).
- Chubb: only the 2016 short form public; current Cyber ERM application behind agent portal (unverified). Contact via chubb.com/us small business page.
- Tokio Marine HCC: cybersubmissions@tmhcc.com (from their appetite sheet); says application 'available on our website'; online quote-and-bind option exists.
- Arch: only 2016 NetSafe 2.0 app; contact via https://insurance.archgroup.com/north-america/united-states/offering/cyber/ .
- CNA: NetProtect 360 application not found; contact local underwriter or cna.com/cyber.
- AIG: XFA PDF only; contact via aig.com cyber page / broker.

No form searched-for or found; no contact route verified (recommend asking through a wholesaler such as AmWINS, RT Specialty, CRC, Burns & Wilcox, or the carrier's distribution/partnerships page): Zurich, AXA XL, Markel, Sompo, Liberty Mutual/Ironshore, Berkley Cyber Risk Solutions (search found no application; berkley.com/business-insurance/cyber is the starting page), The Hanover, Nationwide, HSB/Munich Re, Embroker (online flow only), Vouch (online, startups), Next (online), QBE, Crum & Forster, Resilience, Boost, Sompo. These were NOT individually researched beyond one or two combined searches; absence is unverified.

Online-quote-flow only (no public PDF seen): Cowbell, Embroker, Vouch, Next, Boost, Resilience, Hartford small business (Pronto/ICON), Beazley US small business (myBeazley), TMHCC online bind, Coalition/At-Bay/Corvus primary flows (but each also publishes a PDF).

## Observations

- Newest form found: At-Bay 06/2026. Several others are 2016-2020 editions, so wording/threshold questions may have changed.
- Ransomware supplementals (Corvus, At-Bay, Hartford, TMHCC embedded section 6, plus Admiral/AXIS/AIG not read) are the main deep-control question sets; MFA attestation standard = Travelers CYB-14306.
- Most overlapping field ids: see question_bank.json (sorted by carrier_count).
