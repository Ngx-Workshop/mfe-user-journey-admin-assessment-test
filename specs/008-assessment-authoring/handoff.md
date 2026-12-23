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
