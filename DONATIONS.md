# Support the project

boredom is free, ad-free and open source (MIT). If you'd like to support its
development, you can do so through any channel listed in
[`src/data/donations.json`](src/data/donations.json):

| Field             | Example value                                |
| ----------------- | -------------------------------------------- |
| `githubSponsors`  | `https://github.com/sponsors/yourname`       |
| `patreon`         | `https://patreon.com/yourname`               |
| `ko-fi`           | `https://ko-fi.com/yourname`                 |
| `crypto`          | `[{ "label": "BTC", "address": "bc1..." }]`  |

Empty values are hidden automatically — the About screen only shows the
"Support" section when at least one entry is filled in.

## Notes

- All support links open in the device's browser. The app itself never
  communicates with the network, and no in-app purchases are used. This keeps
  the app compliant with Google Play's external-promotion policy.
- After editing `donations.json`, rebuild the app (`npm run apk`).
