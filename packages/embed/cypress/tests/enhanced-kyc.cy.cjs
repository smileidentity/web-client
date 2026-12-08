describe('enhanced kyc', () => {
  beforeEach(() => {
    cy.loadIDOptions();
    cy.visit('/enhanced_kyc');

    cy.selectBVNIDType();

    cy.getIFrameBody().find('#id-info').should('be.visible');
  });

  it('should show an error message when input is invalid', () => {
    cy.getIFrameBody().get('#id_number-hint').should('not.exist');

    cy.getIFrameBody().find('#id_number').type('12345');

    cy.getIFrameBody().find('#submitForm').click();

    cy.getIFrameBody().find('#id_number-hint').should('be.visible');

    cy.getIFrameBody()
      .find('#id_number-hint')
      .should('contain', 'ID Number is invalid');
  });

  it('should progress when input is valid', () => {
    cy.intercept(
      {
        method: 'POST',
        url: '*v1/async_id_verification*',
      },
      {},
    ).as('submitEnhancedKYC');

    cy.getIFrameBody().find('#id_number').type('12345678901');

    cy.getIFrameBody().find('#submitForm').click();
    cy.wait('@submitEnhancedKYC');
  });

  it('should not complete when the API answers 429 without an error field', () => {
    cy.intercept(
      {
        method: 'POST',
        url: '*v1/async_id_verification*',
      },
      {
        statusCode: 429,
        body: { message: 'Too Many Requests' },
      },
    ).as('rateLimited');

    cy.getIFrameBody().find('#id_number').type('12345678901');

    cy.getIFrameBody().find('#submitForm').click();
    cy.wait('@rateLimited');

    cy.getIFrameBody()
      .find('.validation-message')
      .should('contain', 'Something went wrong');
    cy.getIFrameBody().find('#complete-screen').should('not.be.visible');
  });

  ['span', 'svg'].forEach((child) => {
    it(`should submit once when the Continue ${child} is tapped twice`, () => {
      cy.intercept(
        {
          method: 'POST',
          url: '*v1/async_id_verification*',
        },
        { delay: 1000, body: {} },
      ).as('submitEnhancedKYC');

      cy.getIFrameBody().find('#id_number').type('12345678901');

      // A tap on the label or icon makes it the event target, not the
      // button. Two taps in one tick, as a fast double tap does.
      cy.getIFrameBody()
        .find(`#submitForm ${child}`)
        .then(($el) => {
          const tap = () =>
            new MouseEvent('click', { bubbles: true, cancelable: true });
          $el[0].dispatchEvent(tap());
          $el[0].dispatchEvent(tap());
        });

      cy.wait('@submitEnhancedKYC');
      cy.getIFrameBody().find('#complete-screen').should('be.visible');

      cy.get('@submitEnhancedKYC.all').should('have.length', 1);
    });
  });

  it('should let the user submit again after a failed request', () => {
    cy.intercept(
      {
        method: 'POST',
        url: '*v1/async_id_verification*',
        times: 1,
      },
      {
        statusCode: 429,
        body: { message: 'Too Many Requests' },
      },
    ).as('rateLimited');

    cy.getIFrameBody().find('#id_number').type('12345678901');

    cy.getIFrameBody().find('#submitForm').click();
    cy.wait('@rateLimited');

    cy.getIFrameBody()
      .find('.validation-message')
      .should('contain', 'Something went wrong');

    cy.intercept(
      {
        method: 'POST',
        url: '*v1/async_id_verification*',
      },
      { body: {} },
    ).as('submitEnhancedKYC');

    cy.getIFrameBody().find('#submitForm').should('not.be.disabled').click();
    cy.wait('@submitEnhancedKYC');
    cy.getIFrameBody().find('#complete-screen').should('be.visible');
  });

  it('should show consent screen for the required id type', () => {
    cy.visit('/ekyc-consent-required');

    cy.selectBVNIDType();

    cy.getIFrameBody()
      .find('end-user-consent')
      .shadow()
      .find('#consent-screen')
      .should('be.visible');
  });

  it('should show the select id page', () => {
    cy.getIFrameBody().find('#back-button').click();

    cy.getIFrameBody().find('#select-id-type').should('be.visible');
  });
});
