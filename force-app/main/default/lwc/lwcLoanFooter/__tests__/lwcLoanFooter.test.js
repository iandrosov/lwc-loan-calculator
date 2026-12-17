import { createElement } from 'lwc';
import LwcLoanFooter from 'c/lwcLoanFooter';

describe('c-lwc-loan-footer', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('renders a default slot in the description container', () => {
        const element = createElement('c-lwc-loan-footer', { is: LwcLoanFooter });
        document.body.appendChild(element);

        expect(element.shadowRoot.querySelector('.description slot')).not.toBeNull();
    });

    it('exposes the source property', () => {
        const element = createElement('c-lwc-loan-footer', { is: LwcLoanFooter });
        element.source = 'lwc/lwcLoanValuesInput';
        document.body.appendChild(element);

        expect(element.source).toBe('lwc/lwcLoanValuesInput');
    });
});
