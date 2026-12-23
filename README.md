# DMCATrack

Free tracker for paid backlinks and guest posts: **https://dmcatrack.com**

It saves the page on the first check and later shows what changed: link removed, nofollow, noindex, a new anchor or extra outbound links. It counts down the seller's guarantee and drafts a claim letter. Free for 25 links.

DMCA stands for the four ways a paid link goes wrong: **D**ropped, **M**odified, **C**rowded, **A**bandoned (this last check is still in development).

## Free tools, no sign-up

- [Noindex checker](https://dmcatrack.com/noindex-checker/): robots meta tag and X-Robots-Tag header
- [External link checker](https://dmcatrack.com/external-link-checker/): every outbound link found in a page's HTML
- [Dofollow and nofollow link checker](https://dmcatrack.com/nofollow-link-checker/)

## Guides

- [Guest post link removed? What to do, with an email template](https://dmcatrack.com/guest-post-link-removed/)
- [Guest post checklist](https://dmcatrack.com/guest-post-checklist/)
- [Link insertion checklist](https://dmcatrack.com/link-insertion-checklist/)

## Limits

Automatic checks run once a month. Links added by scripts can be missing, and some sites block the checker.

This repository holds the website. It has no dependencies: `node build.mjs` builds the pages from `src/`.
