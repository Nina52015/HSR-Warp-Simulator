import { t } from 'svelte-i18n';
import { musics, albumList } from '$lib/stores/phonograph-store';

const trackAlbums = {
	'laughter-2': '',
	'inside': '',
	'of-snow-and-ember': '',
	'cave-3': '',
	'ep6': '',
	'cave-2': '',
	'out-of-control': '',
	'ripples': '',
	'astral-theater-2': '',
	'flares': '',
	'white-night': '',
	'svah-sanishyu': '',
	'chasing-the-wind': '',
	'interstellar-journey': '',
	'ep1': '',
	'nameless-faces': '',
	'on-the-journey': '',
	'ravings': '',
	'side-quest-king': '',
	'no-dazzle-no-break': '',
	'laughter-3': '',
};

export const loadTracks = async () => {
	const trackList = [];
	const albums = Object.keys(trackAlbums);
	albumList.set([...albums, 'custom-musics']);
	const data = await import('../../data/tracks/catalog.json');
	const catalog = data.default;
	for (const album of albums) {
		const tracks = catalog[album] || {};
		Object.keys(tracks).forEach((sourceID) => {
			const item = tracks[sourceID];
			if (!item) return;
			if (typeof item === 'string') return trackList.push({ album, sourceID, title: item });
			const { title, description } = item || {};
			trackList.push({ album, sourceID, title, description });
		});
	}
	musics.set(trackList);
};

const albumCover = (album, images = []) => {
	if (album in trackAlbums) {
		return [{ src: `/tracks/cover/${album}.jpg`, sizes: '512x512', type: 'image/jpeg' }];
	}
	return images.map(({ height, width, url }) => ({ src: url, sizes: `${width}x${height}`, type: 'image/png' }));
};

const albumTitle = (album) => {
	let localeAlbum;
	t.subscribe((l) => { localeAlbum = l(`phonograph.${album}`); });
	return localeAlbum;
};

export const mediaSessionHandler = (args) => {
	if (!args) return new MediaMetadata(null);
	const { title, album, artist = 'Hoyo-MiX', images = [] } = args;
	if ('mediaSession' in navigator) {
		navigator.mediaSession.metadata = new MediaMetadata({
			album: albumTitle(album),
			artwork: albumCover(album, images),
			title,
			artist
		});
	}
};
