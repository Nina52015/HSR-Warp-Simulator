let options = {
	root: null,
	rootMargin: '0px',
	threshold: 0
};

export const lazyLoad = (image, src) => {
	let currentSrc = src;
	let observer = null;

	const loaded = () => {
		image.style.opacity = '1';
	};

	const load = () => {
		if (!currentSrc) return;
		// Attach the listener before setting src: local files can finish
		// loading before a later-attached listener would ever fire.
		image.addEventListener('load', loaded, { once: true });
		image.src = currentSrc;
		if (image.complete && image.naturalWidth > 0) {
			image.style.transition = 'unset';
			loaded();
		}
	};

	const observe = () => {
		image.style.opacity = '0';
		if (!currentSrc) return;
		observer = new IntersectionObserver((entries) => {
			if (entries[0].isIntersecting) {
				load();
				observer.disconnect();
				observer = null;
			}
		}, options);
		observer.observe(image);
	};

	observe();

	return {
		// Svelte action update: src arrived/changed after mount
		update(newSrc) {
			if (newSrc === currentSrc) return;
			currentSrc = newSrc;
			if (observer) {
				observer.disconnect();
				observer = null;
				observe();
			} else {
				load();
			}
		},
		destroy() {
			if (observer) observer.disconnect();
			image.removeEventListener('load', loaded);
		}
	};
};
