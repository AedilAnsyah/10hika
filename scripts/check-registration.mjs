import assert from 'node:assert/strict'

// Check the sanitized config. Payload defaults virtual fields to read-only.
process.env.HOSTED_CMS = 'true'
const {default: config} = await import('../src/payload.config.ts')
const users = (await config).collections.find(c => c.slug === 'users')
const code = users.fields.find(field => field.name === 'setupCode')
assert.equal(code.virtual, true)
assert.equal(code.admin.hidden, false)
assert.equal(code.admin.readOnly, false)
assert.equal(code.admin.condition({}, {}, {user: null}), true)
assert.equal(code.admin.condition({}, {}, {user: {role: 'owner'}}), false)
