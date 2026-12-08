import {waitForElementLight} from "@utils/dom/observation/mutation.js";
import markup from './markup.html?raw'
import './style.css'
import {mediaMatcher} from "@utils";

const button = await waitForElementLight('.reservation-hotel-card');
const isMarkup = document.querySelector('.e-sim');
if (!isMarkup) button.insertAdjacentHTML('afterend', markup)

mediaMatcher(768, (isMobile) => {
    const buttons = [...document.querySelectorAll('.e-sim coral-button')];
    if (buttons.length === 0)  return;
    if (isMobile) {
        buttons.forEach(button => {
            button.setAttribute('size', 'large');
        })
    } else {
        buttons.forEach(button => {
            button.setAttribute('size', 'medium');
        })
    }
})