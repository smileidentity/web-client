// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

// -- Get iFrame body
Cypress.Commands.add('getIFrameBody', () => {
  cy.log('getIFrameBody');

  return cy
    .get('iframe[data-cy="smile-identity-hosted-web-integration"]', {
      log: false,
    })
    .its('0.contentDocument.body', { log: false })
    .should('not.be.empty')
    .then((body) => cy.wrap(body, { log: false }));
});

// -- Replace the iframe's camera with a black canvas stream, so camera
// screens do not wait on the browser's own fake device to start.
Cypress.Commands.add('stubIframeCamera', () => {
  cy.get('iframe[data-cy="smile-identity-hosted-web-integration"]')
    .its('0.contentWindow')
    .should('exist')
    .then((iframeWin) => {
      const fakeDeviceId = 'fake-device';
      const canvas = iframeWin.document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      const fakeStream = canvas.captureStream(30);

      // The app resolves camera name by matching track.getSettings().deviceId
      // to enumerateDevices() output. Canvas streams do not provide a useful
      // deviceId by default, so we patch it for deterministic metadata.
      const [videoTrack] = fakeStream.getVideoTracks();
      if (videoTrack && typeof videoTrack.getSettings === 'function') {
        const originalGetSettings = videoTrack.getSettings.bind(videoTrack);
        videoTrack.getSettings = () => ({
          ...originalGetSettings(),
          deviceId: fakeDeviceId,
        });
      }

      const mediaDevices = iframeWin.navigator.mediaDevices || {};

      Object.defineProperty(iframeWin.navigator, 'mediaDevices', {
        configurable: true,
        value: {
          ...mediaDevices,
          enumerateDevices: () =>
            Promise.resolve([
              {
                deviceId: fakeDeviceId,
                kind: 'videoinput',
                label: 'Fake Camera',
              },
            ]),
          getUserMedia: () => Promise.resolve(fakeStream),
        },
      });
    });
});

Cypress.Commands.add(
  'loadIDOptions',
  (baseApiUrl = '**/v1', locale = 'en-GB') => {
    cy.log('loadingIDOptions');

    cy.intercept('GET', `${baseApiUrl}/services?locale=${locale}`, {
      fixture: 'services.json',
    });

    cy.intercept('POST', `${baseApiUrl}/valid_documents?locale=${locale}`, {
      fixture: 'valid_documents.json',
    });

    cy.intercept('POST', `${baseApiUrl}/products_config`, {
      fixture: 'products_config.json',
    });

    cy.intercept('POST', `${baseApiUrl}/totp_consent`, {
      statusCode: 200,
      body: {
        message: 'Select OTP Delivery Mode',
        modes: [
          {
            sms: '08001****67',
          },
          {
            email: 'fa*****il@gmail.com',
          },
        ],
        session_id: '0000000000000',
        success: true,
      },
    });

    cy.intercept('POST', `${baseApiUrl}/totp_consent/mode`, {
      statusCode: 200,
      body: {
        message: 'OTP Delivery Mode Selected',
        success: true,
      },
    });

    cy.intercept('POST', `${baseApiUrl}/totp_consent/otp`, {
      statusCode: 200,
      body: {
        message: 'OTP Confirmed',
        success: true,
      },
    });
  },
);

Cypress.Commands.add('selectBVNIDType', () => {
  cy.loadIDOptions('https://example.smileidentity.com/v1');

  cy.log('selectingBVNIDType');

  cy.getIFrameBody().find('#country').select('NG');

  cy.getIFrameBody().find('#id_type').select('BVN');

  cy.getIFrameBody().find('#submitConfig').click();
});

Cypress.Commands.add('selectBVNMFAIDType', () => {
  cy.loadIDOptions('https://example.smileidentity.com/v1');

  cy.log('selectingBVNMFAIDType');

  cy.getIFrameBody().find('#country').select('NG');

  cy.getIFrameBody().find('#id_type').select('BVN_MFA');

  cy.getIFrameBody().find('#submitConfig').click();
});

Cypress.Commands.add('selectNINIDType', () => {
  cy.loadIDOptions('https://example.smileidentity.com/v1');

  cy.log('selectingNINIDType');

  cy.getIFrameBody().find('#country').select('NG');

  cy.getIFrameBody().find('#id_type').select('NIN');

  cy.getIFrameBody().find('#submitConfig').click();
});

Cypress.Commands.add('selectVOTERIDType', () => {
  cy.loadIDOptions('https://example.smileidentity.com/v1');

  cy.log('selectingVoterIdType');

  cy.getIFrameBody().find('#country').select('NG');

  cy.getIFrameBody().find('#id_type').select('VOTER_ID');

  cy.getIFrameBody().find('#submitConfig').click();
});

Cypress.Commands.add('selectPASSPORTIDType', () => {
  cy.loadIDOptions('https://example.smileidentity.com/v1');

  cy.log('selectingPASSPORTIDType');

  cy.getIFrameBody().find('smileid-combobox-trigger input').type('Nigeria');

  cy.getIFrameBody().find('smileid-combobox-option[value="NG"]').click();

  cy.getIFrameBody().find('smileid-combobox-trigger > button').click();

  cy.getIFrameBody()
    .find('smileid-combobox-option[value="PASSPORT__Passport"]')
    .click();

  cy.getIFrameBody().find('#submitConfig').click();
});

Cypress.Commands.add('selectZAGREENBOOKIDType', () => {
  cy.loadIDOptions('https://example.smileidentity.com/v1');

  cy.log('selectingPASSPORTIDType');

  cy.getIFrameBody()
    .find('smileid-combobox-trigger input')
    .type('South Africa');

  cy.getIFrameBody().find('smileid-combobox-option[value="ZA"]').click();

  cy.getIFrameBody().find('smileid-combobox-trigger > button').click();

  cy.getIFrameBody()
    .find(
      'smileid-combobox-option[value="GREEN_BOOK__National ID Document (Green Book)"]',
    )
    .click();

  cy.getIFrameBody().find('#submitConfig').click();
});

Cypress.Commands.add('selectKRAType', () => {
  cy.loadIDOptions('https://example.smileidentity.com/v1');

  cy.log('selectKRAType');

  cy.getIFrameBody().find('#country').select('KE');

  cy.getIFrameBody().find('#id_type').select('KRA_PIN');

  cy.getIFrameBody().find('#submitConfig').click();
});

Cypress.Commands.add('selectKEDriversLicenseType', () => {
  cy.loadIDOptions('https://example.smileidentity.com/v1');

  cy.log('selectDriversLicenseType');

  cy.getIFrameBody().find('#country').select('KE');

  cy.getIFrameBody().find('#id_type').select('DRIVERS_LICENSE');

  cy.getIFrameBody().find('#submitConfig').click();
});

Cypress.Commands.add('getTotpConsentApp', () => {
  cy.getIFrameBody()
    .find('end-user-consent')
    .shadow()
    .find('totp-consent')
    .shadow();
});

Cypress.Commands.add('navigateThroughTotpConsentApp', () => {
  cy.getIFrameBody().find('end-user-consent').shadow().find('#allow').click();

  cy.getTotpConsentApp().find('#id_number').type('00000000000');

  cy.getTotpConsentApp().find('#query-otp-modes').click();

  cy.getTotpConsentApp()
    .find('form[name="select-mode-form"]')
    .should('be.visible');

  cy.getTotpConsentApp().find('[type="radio"]').check('email');

  cy.getTotpConsentApp().find('#select-otp-mode').click();

  cy.getTotpConsentApp().find('#submit-otp').should('be.visible');

  cy.getTotpConsentApp().find('#totp-token').type('000000');

  cy.getTotpConsentApp().find('#submit-otp').click();
});

Cypress.Commands.add('navigateThroughCameraScreens', () => {
  cy.log('SmartCameraWeb: disable image tests');

  cy.getIFrameBody()
    .find('smart-camera-web')
    .invoke('attr', 'disable-image-tests', 'true');

  cy.getIFrameBody()
    .find('smart-camera-web')
    .shadow()
    .find('selfie-capture-instructions')
    .shadow()
    .find('#allow')
    .click();

  cy.getIFrameBody()
    .find('smart-camera-web')
    .shadow()
    .find('selfie-capture-instructions')
    .should('not.be.visible');

  cy.getIFrameBody()
    .find('smart-camera-web')
    .shadow()
    .find('selfie-capture-wrapper')
    .shadow()
    .find('selfie-capture')
    .should('be.visible');

  cy.getIFrameBody()
    .find('smart-camera-web')
    .shadow()
    .find('selfie-capture-wrapper')
    .shadow()
    .find('selfie-capture')
    .shadow()
    .find('#start-image-capture')
    .click();

  cy.wait(8000);

  cy.getIFrameBody()
    .find('smart-camera-web')
    .shadow()
    .find('selfie-capture-review')
    .shadow()
    .find('#select-id-image')
    .click();
});
