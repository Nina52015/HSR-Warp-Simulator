export const handleError = async ({ error }) => {
	const errorId = crypto.randomUUID();
	return { message: String(error?.message ?? error), errorId };
};
