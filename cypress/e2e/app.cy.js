describe('Basic usage', () => {
  it('converts SRO to syllabics', () => {
    cy.visit('http://localhost:1234')
    cy.get('#sro').type('aaniin, pooshoo!')
    cy.get('#syl').should('have.value', 'ᐋᓃᐣ, ᐴᔔ!')
  })

  it('converts Syllabics to SRO', () => {
    cy.visit('http://localhost:1234')
    cy.get('#syl').type('ᐋᓃᐣ, ᐴᔔ!')
    cy.get('#sro').should('have.value', 'ānīn, pōšō!')
  })
})

describe('Text substitutions', () => {
  it('can be disabled', () => {
    cy.visit('http://localhost:1234')
    cy.get('#settings').click()
    cy.get('[data-cy=option-substitutions]').click()

    cy.get('#sro').type('aaniin, pooshoo!')
    // This is invalid SRO, so it will not be converted:
    cy.get('#syl').should('have.value', 'aaniin, pooshoo!')

    cy.get('#sro').clear().type('s')
    cy.get('[data-cy=option-substitutions]').check()
    cy.get('#sro').type('{moveToEnd}h').should('have.value', 'š')
  })

  it('sets the cursor position in the right place', () => {
    cy.visit('http://localhost:1234')
    cy.get('#sro').type('anin, pōs!{moveToStart}{rightArrow}a{rightArrow}i{moveToEnd}{leftArrow}hoo')
    cy.get('#sro').should('have.value', 'ānīn, pōšō!')
  })

  it('keeps both boxes in sync when switching between them', () => {
    cy.visit('http://localhost:1234')
    cy.get('#sro').type('a!')
    cy.get('#syl').clear()
    cy.get('#sro').should('have.value', '')
    cy.get('#syl').type('ᐊ?')
    cy.get('#sro').type('{moveToStart}{rightArrow}a').should('have.value', 'ā?')
    cy.get('#syl').should('have.value', 'ᐋ?')
    cy.get('#sro').clear()
    cy.get('#syl').should('have.value', '')
  })

  it('keeps a replacement that increases the length by one', () => {
    cy.visit('http://localhost:1234')
    cy.get('#sro').type('a!').then(($sro) => {
      $sro[0].setRangeText('a?', 1, 2, 'end')
    }).trigger('input')
    cy.get('#sro').should('have.value', 'aa?')
  })

  it('leaves an active composition alone', () => {
    cy.visit('http://localhost:1234')
    cy.get('#sro').type('a').invoke('val', 'aa').trigger('input', { isComposing: true })
    cy.get('#sro').should('have.value', 'aa')
  })
})
