import markup from './markup.html?raw';
import './style.css';

const obj = document.getElementById('kotofey-link');
if (!obj) document.body.insertAdjacentHTML('beforeend', markup)
