# Assessment authoring handoff

The Figma page Admin - Assessment Tests (78:41056) is implemented in the admin
remote. The host still owns navigation. The catalog shows seven rows and a full
question inspector. Local preview, inline answer selection, readiness, keyboard
and drag ordering, save recovery, read-only views and copy use real definitions.
The shared art mirrors the learner assessment illustrations.

## Verification

Production build, source layout check, strict Angular test compilation and
48 Jasmine specs passed. The local evaluation ran the compiled specs in jsdom
because this environment prevents the Karma server binding a socket. Verify
ChromeHeadless and hosted keyboard, responsive and theme behavior separately.
The production bundle contains remoteEntry.js and both theme illustrations.

## Integration

Deploy service-assessment-test with the optional hasAttempts flag first. Keep
the current published DTO dependency until the next manual contract release.
The existing gateway routes suffice. Copy is a POST without source metadata.
If a save is rejected after a learner starts, the user can keep their draft
and save a separate copy. Preview is isolated from learner persistence.

## Beta UI review · 2026-12-22

Keep service identifiers and attempt locks unchanged. Adjust the catalog, question list, step indicators, level hint and choice controls using theme tokens. Give both feedback fields a common minimum height.

The production build and layout check passed. Tests ran with Angular AOT and Jasmine in JSDOM because local browser serving was unavailable. All 50 Jasmine checks passed, including subject label handling and read-only actions. The first live assessment had attempts, so its actions intentionally differ from the editable sample.

The shared header owns the 72px navigation bar and active menu. The admin shell resets scroll between authoring paths. Service contracts are unchanged.

At 390px in Rewind, the default “Recently updated” label overlapped the arrow. Allow extra room for sorting and stack the controls on narrower phones.
