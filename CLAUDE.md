# CLAUDE.md

Guidance for Claude Code working on `qrsmith`: payload parsing and building,
print geometry and error-correction accounting for QR codes, against ISO/IEC
18004. Start with [README.md](README.md) and
[CONTRIBUTING.md](CONTRIBUTING.md); this file holds the decisions and the
reasons for them.

```bash
npm ci
npm run typecheck
npm test
```

## Working here

- This repository is the source of truth. Work on a branch and open a PR.
- This is a public repo: docs updated with the code, a CHANGELOG entry for
  anything user-visible, tests for new behaviour.
- Consumers install it from git pinned to a commit, so a merge reaches them
  only when they move the pin. `exports` (including `./vendor/jsqr.js`) and
  `files` decide what they get; `test/package.test.ts` checks the packed file
  list.
- Maintenance means checking open PRs and security alerts, verifying and
  merging them.

## Severity

`error` means the artifact is broken, `code` values are the stable API and never
change meaning, `severity` is a judgement and can be re-tuned. See
`CHANGELOG.md`.

## Vendored code, zero runtime dependencies

The encoder (`uqr`) and decoder (`jsQR`) are **vendored into `vendor/`**, not
installed. Supply-chain compromise of a transitive dependency is the realistic
attack on a package like this, and there is no tree to compromise. Both are
unminified and were reviewed; the decoder was checked for zero
`fetch`/`eval`/DOM/storage usage. Each carries a small, clearly-marked local
change — an added `export` line, and for jsQR a UMD global fixed from `this` to
`globalThis` so it imports under ESM. **No logic is modified**, so an upstream
diff stays readable. Don't reformat them. The update procedure is in
`vendor/README.md`.

**Do not `npm install qrcodegen`.** That name on npm is an unrelated v0.0.1 from
2022, not the well-known Nayuki implementation people mean by it.

## Decisions that look wrong and aren't

- **`encodePlan` passes `border: 0`** — uqr adds a one-module border by default,
  which would make `size` disagree with the version's true module count and skew
  every physical measurement. It throws if that stops holding. `boostEcc` is off
  so the reported level is the chosen one and the budget numbers stay true.
- **Correctable codewords are half the parity**, because a decoder does not know
  where a logo is and Reed–Solomon needs two parity symbols per
  unknown-position error. Treating all parity as correctable overstates the
  budget by exactly 2× — the difference between advice that works and advice
  that gets codes rejected at the door.
- **Covering a function pattern is an error, not a budget cost.** Error
  correction protects the payload, not the scaffolding used to locate it.
  Coverage is counted from the encoder's own module type map, because alignment
  patterns move with the version.
- **Byte length, never `String.length`**, anywhere size is computed.
- **The Wi-Fi field order follows the WPA3 specification's grammar** (§7.1: T,
  R, S, H, I, P, K), so `R:1` sits immediately after the type and before the
  SSID — matching the spec's own example,
  `WIFI:T:WPA;R:1;S:MyNet;P:MyPassword;;`. Parsers scan for prefixes and would
  accept any order; there is no reason to emit a different one. The spec asks
  for percent-encoding and Android backslash-escapes per ZXing — the escaping
  follows ZXing, because that is what the scanners people own implement.
- **WPA3-only is `T:WPA` plus `R:1`, never `T:SAE`.** The spec's own example
  uses the former, and iOS and most Android builds treat `T:WPA` as a wildcard
  that negotiates the strongest protocol on offer. SAE is still selectable so
  someone told to use it can read why not.
- **An all-hex password is quoted only at 10, 26 or 64 characters** — the
  lengths at which a hex key genuinely exists (WEP, WEP, raw WPA PMK). The ZXing
  convention says quote any all-hex value, but a parser that does not strip the
  quotes joins with them included, and `12345678` is one of the commonest
  password shapes there is. At any other length no parser can read the value as
  hex, so the quotes are pure risk. SSIDs keep the unconditional convention:
  there is no length at which an SSID is unambiguously not hex.
- **WEP key lengths are checked under both readings.** `abcde` is five ASCII
  characters that happen to all be hex digits; testing hex first and stopping
  rejects a key every access point accepts.
- **`src/raster.ts` exists so the round trip runs in plain Node** with no canvas.
  Keep it that way — a browser-dependent property test would not get run.

## Before an npm release

`main`/`types`/`exports` point at TypeScript source, so `private: true` stays
until there is a build emitting `.js` + `.d.ts`.
