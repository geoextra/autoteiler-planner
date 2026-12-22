import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_MAPBOX_ACCESS_TOKEN: {
		public: true,
		static: true,
		description: 'Public Mapbox token (pk.…) for the map, place search and directions'
	}
});
