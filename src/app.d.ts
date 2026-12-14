// Cloudflare Workers expose the colo's cache as `caches.default`.
interface CacheStorage {
	readonly default: Cache;
}
