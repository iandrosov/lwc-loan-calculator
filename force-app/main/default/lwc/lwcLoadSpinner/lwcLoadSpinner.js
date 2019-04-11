import { LightningElement, api } from 'lwc';

export default class LwcLoadSpinner extends LightningElement {
    @api percentage;
    @api loaded = false;
}