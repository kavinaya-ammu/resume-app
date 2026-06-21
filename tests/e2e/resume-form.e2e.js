// E2E test: drives the resume form in an actual browser via Selenium,
// talking to the Selenium Grid container the Jenkinsfile starts on :4444,
// against the app container the Jenkinsfile starts on :3000.
//
// Adjust selectors (By.id/By.name) to match your real form's HTML in
// public/. I didn't have visibility into that file either -- treat the
// IDs below as placeholders.

const { Builder, By, until } = require('selenium-webdriver');

(async function run() {
  const driver = await new Builder()
    .usingServer('http://localhost:4444/wd/hub')
    .forBrowser('chrome')
    .build();

  try {
    await driver.get('http://localhost:3000/');
    await driver.wait(until.titleContains('Resume'), 5000);

    // Example: fill and submit the form -- replace with real field IDs
    await driver.findElement(By.id('name')).sendKeys('Charles E2E Test');
    await driver.findElement(By.id('email')).sendKeys('charles.e2e@example.com');
    await driver.findElement(By.id('submit')).click();

    await driver.wait(until.elementLocated(By.css('.success-message')), 5000);
    console.log('E2E test passed: resume form submitted successfully');
  } catch (err) {
    console.error('E2E test failed:', err.message);
    process.exitCode = 1;
  } finally {
    await driver.quit();
  }
})();
