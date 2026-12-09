describe('enhanced document verification', () => {
  beforeEach(() => {
    cy.intercept(
      {
        method: 'POST',
        url: '*upload*',
      },
      {
        upload_url:
          'https://smile-uploads-development01.s3.us-west-2.amazonaws.com/videos/212/212-0000060103-0gdzke3mdtlco5k0sdfh6vifzcrd3n/ekyc_smartselfie.zip',
      },
    ).as('getUploadURL');

    cy.intercept(
      {
        method: 'PUT',
        url: 'https://smile-uploads-development01.s3.us-west-2.amazonaws.com/videos/212/212-0000060103-0gdzke3mdtlco5k0sdfh6vifzcrd3n/ekyc_smartselfie.zip',
      },
      {
        statusCode: 200,
      },
    ).as('successfulUpload');

    cy.loadIDOptions();

    cy.visit('/enhanced_document_verification');

    cy.stubIframeCamera();

    cy.selectVOTERIDType();

    cy.navigateThroughCameraScreens();
  });

  it('should capture selfie and id image', () => {
    cy.getIFrameBody()
      .find('smart-camera-web')
      .invoke('attr', 'document-type')
      .should('eq', 'VOTER_ID');

    cy.getIFrameBody()
      .find('smart-camera-web')
      .shadow()
      .find('document-capture-instructions')
      .should('be.visible');

    cy.getIFrameBody()
      .find('smart-camera-web')
      .shadow()
      .find('document-capture-instructions#document-capture-instructions-front')
      .shadow()
      .find('#take-photo')
      .click();

    cy.getIFrameBody()
      .find('smart-camera-web')
      .shadow()
      .find('document-capture-instructions#document-capture-instructions-front')
      .should('not.be.visible');

    cy.getIFrameBody()
      .find('smart-camera-web')
      .shadow()
      .find('document-capture#document-capture-front')
      .should('be.visible');

    // The capture button shows once the video stream has loaded; wait for
    // the camera rather than racing it.
    cy.getIFrameBody()
      .find('smart-camera-web')
      .shadow()
      .find('document-capture#document-capture-front')
      .should('have.attr', 'data-camera-ready', 'true');

    cy.getIFrameBody()
      .find('smart-camera-web')
      .shadow()
      .find('document-capture#document-capture-front')
      .shadow()
      .find('#loader')
      .should('have.prop', 'hidden', true);

    cy.getIFrameBody()
      .find('smart-camera-web')
      .shadow()
      .find('document-capture#document-capture-front')
      .shadow()
      .find('#capture-id-image')
      .should('be.visible')
      .click();

    cy.getIFrameBody()
      .find('smart-camera-web')
      .shadow()
      .find('document-capture#document-capture-front')
      .should('not.be.visible');

    cy.getIFrameBody()
      .find('smart-camera-web')
      .shadow()
      .find('document-capture-review#front-of-document-capture-review')
      .should('be.visible');

    cy.getIFrameBody()
      .find('smart-camera-web')
      .shadow()
      .find('document-capture-review#front-of-document-capture-review')
      .shadow()
      .find('#select-id-image')
      .click();

    cy.getIFrameBody()
      .find('smart-camera-web')
      .shadow()
      .find('document-capture-review#front-of-document-capture-review')
      .should('not.be.visible');

    cy.wait('@getUploadURL').should((interception) => {
      // Check request body
      const body = interception.request.body;
      const metadata = {};
      body.metadata.forEach(({ name, value }) => {
        metadata[name] = value;
      });
      expect(metadata.browser_version).to.match(/^\d+(\.\d+)+$/);
      expect(metadata.document_front_image_origin).to.equal(
        'camera_manual_capture',
      );
      expect(metadata.selfie_image_origin).to.equal('front_camera');
      expect(metadata.active_liveness_type).to.equal('smile');
      expect(metadata.active_liveness_version).to.equal('0.0.1');
      expect(metadata.fingerprint).to.be.a('string');
      expect(metadata.user_agent).to.be.a('string');
      expect(metadata.document_front_capture_camera_name).to.be.a('string');
      expect(metadata.camera_name).to.be.a('string');
      expect(Number(metadata.selfie_capture_duration_ms)).to.be.greaterThan(0);

      // Check request headers
      const headers = interception.request.headers;
      expect(headers).to.have.property('smileid-request-mac');
      expect(headers['smileid-request-mac']).to.be.a('string');
      expect(headers).to.have.property('smileid-request-timestamp');
      expect(headers['smileid-request-timestamp']).to.match(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
      );
      expect(headers).to.have.property('smileid-partner-id');
      expect(headers['smileid-partner-id']).to.be.a('string');
    });

    cy.wait('@successfulUpload');

    // The document submission UI now shows the completion state in-place
    // (image + tick) rather than switching to the legacy #complete-screen.
    cy.getIFrameBody()
      .find('#doc-submission')
      .should('have.attr', 'submission-state', 'success');
  });
});
