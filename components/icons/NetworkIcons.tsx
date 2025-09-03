
import React from 'react';

export const EthereumIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2L11.23 3.44L6 11.5L12 15.5L18 11.5L12.77 3.44L12 2Z" fill="currentColor"/>
    <path d="M12 16.82L6 12.82L12 22L18 12.82L12 16.82Z" fill="currentColor"/>
  </svg>
);

export const PolygonIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6.333 7.833L10.5 5.5V10L8.25 11.167L6.333 7.833Z" fill="currentColor"/>
    <path d="M11.5 5.5L17.667 7.833L15.75 11.167L11.5 10V5.5Z" fill="currentColor"/>
    <path d="M11.5 14L15.75 12.833L17.667 16.167L11.5 18.5V14Z" fill="currentColor"/>
    <path d="M11.5 14V18.5L6.333 16.167L8.25 12.833L11.5 14Z" fill="currentColor"/>
  </svg>
);
