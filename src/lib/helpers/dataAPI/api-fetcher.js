// 本地音源：歌曲文件放在 static/tracks/<id>.mp3
export const fetchMedia = async (id, type = 'audio') => {
	return {
		status: 'ok',
		message: 'ok',
		download: `/tracks/${id}.mp3`,
		images: [],
		title: '',
		author: '',
		description: ''
	};
};

export const toBlob = async (url) => url;
