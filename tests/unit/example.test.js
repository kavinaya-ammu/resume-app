// Example unit test. Replace with tests for your actual server.js logic
// once it has small, exported functions to test in isolation
// (e.g. an input validator for the resume form).
//
// If server.js currently has all logic inline inside route handlers,
// pull validation/formatting logic into its own module (e.g. validators.js)
// so it can be unit tested without spinning up Express or MySQL at all.
// That's the real distinction vs an integration test: a unit test should
// run in milliseconds with zero network/DB dependency.

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

describe('isValidEmail (example unit test)', () => {
  test('accepts a well-formed email', () => {
    expect(isValidEmail('charles@example.com')).toBe(true);
  });

  test('rejects a missing @ symbol', () => {
    expect(isValidEmail('charlesexample.com')).toBe(false);
  });

  test('rejects non-string input', () => {
    expect(isValidEmail(null)).toBe(false);
  });
});
