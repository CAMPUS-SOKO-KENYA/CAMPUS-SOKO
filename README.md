# Campus Soko — Kenya-wide marketplace

A mobile-friendly student marketplace prototype, structured for universities and colleges across all 47 counties in Kenya.

## Run
Open `index.html` in a browser. No build tooling is required.

## National institution directory
`data/kenya-institutions.json` contains:
- All 47 Kenyan counties.
- 36 public chartered and 33 private chartered universities listed by the Commission for University Education (CUE) in its 5 November 2026 approved-universities register.
- A link to TVETA's live institution register for current registered/licensed TVET colleges and vocational institutions.

Sources:
- CUE: https://www.cue.or.ke/index.php?Itemid=492&id=81%3Aapproved-academic-programmes-dec-2023&option=com_phocadownload&view=category
- TVETA: https://tveta.go.ke/accredited-institutions/

## Important scope and accuracy
This directory makes the product ready to serve institutions nationwide; it does not mean every institution has formally partnered with Campus Soko or that every student is already enrolled. TVET listings should be synchronized from TVETA's current register before production launch, including licence status and expiry. Campus-level branches should be verified separately because one university may operate multiple campuses.

## Prototype limitations
Listings are in browser memory only and disappear on refresh. Authentication, database persistence, photo uploads, chat, M-Pesa, verification, moderation, and production security remain to be implemented.
