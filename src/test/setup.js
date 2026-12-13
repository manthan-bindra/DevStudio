import "@testing-library/jest-dom";
import { TextDecoder, TextEncoder } from "util";

// React Router needs these, and the Jest browser environment lacks them.
Object.assign(global, { TextDecoder, TextEncoder });

// The test browser does not implement <dialog> methods.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
