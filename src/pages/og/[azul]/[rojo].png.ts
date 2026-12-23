import type { APIRoute, GetStaticPaths } from "astro";
import { MANDATES, type MandateSlug } from "../../../data/mandates";
import { renderDuelOgImage } from "../../../lib/ogImage";

export const prerender = true;

export const getStaticPaths: GetStaticPaths = () => {
	const paths: Array<{ params: { azul: MandateSlug; rojo: MandateSlug } }> = [];
	for (const blue of MANDATES) {
		for (const red of MANDATES) {
			if (blue.slug === red.slug) continue;
			paths.push({
				params: { azul: blue.slug, rojo: red.slug },
			});
		}
	}
	return paths;
};

export const GET: APIRoute = async ({ params }) => {
	const azul = params.azul as MandateSlug;
	const rojo = params.rojo as MandateSlug;
	const png = await renderDuelOgImage(azul, rojo);
	return new Response(new Uint8Array(png), {
		headers: {
			"Content-Type": "image/png",
			"Cache-Control": "public, max-age=31536000, immutable",
		},
	});
};
