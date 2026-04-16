import { initHeader } from './modules/header';
import { initStats } from './modules/stats';
import { initContactForm } from './modules/form';
import { initBackToTop } from './modules/backToTop';

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initStats();
  initContactForm();
  initBackToTop();
});
