// lwcMortgage.test.js
import { createElement } from 'lwc';
import lwcMortgage from 'c/lwcMortgage';

describe('c-lwcMortgage', () => {
    afterEach(() => {
        // The jsdom instance is shared across test cases in a single file so reset the DOM
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });
     
});