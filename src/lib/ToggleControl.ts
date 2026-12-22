import type { IControl } from 'mapbox-gl';

/** Small text button in the map's control stack that can be switched on and off. */
export class ToggleControl implements IControl {
	private container = document.createElement('div');
	private button = document.createElement('button');

	constructor(text: string, label: string, onclick: () => void) {
		this.container.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
		this.button.type = 'button';
		this.button.textContent = text;
		this.button.title = label;
		this.button.setAttribute('aria-label', label);
		this.button.style.cssText = 'font: 700 12px/29px sans-serif; color: #333;';
		this.button.addEventListener('click', onclick);
		this.container.append(this.button);
	}

	setPressed(pressed: boolean) {
		this.button.setAttribute('aria-pressed', String(pressed));
		this.button.style.background = pressed ? '#fde047' : '';
	}

	onAdd() {
		return this.container;
	}

	onRemove() {
		this.container.remove();
	}
}
