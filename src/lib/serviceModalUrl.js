const SERVICE_QUERY_PARAM = 'service';

export function updateServiceModalUrl(key) {
    if (typeof window === 'undefined') return;

    const url = new URL(window.location.href);
    if (key) {
        url.searchParams.set(SERVICE_QUERY_PARAM, key);
    } else {
        url.searchParams.delete(SERVICE_QUERY_PARAM);
    }

    window.history.replaceState(
        window.history.state,
        '',
        `${url.pathname}${url.search}${url.hash}`,
    );
}

export function getServiceModalKey() {
    if (typeof window === 'undefined') return '';
    return new URL(window.location.href).searchParams.get(SERVICE_QUERY_PARAM)?.trim() || '';
}
