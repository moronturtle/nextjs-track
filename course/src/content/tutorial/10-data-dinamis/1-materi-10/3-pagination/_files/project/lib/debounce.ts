type Debounced<Args extends unknown[]> = {
  (...args: Args): void;
  cancel: () => void;
  flush: () => void;
};

export function debounce<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay: number,
): Debounced<Args> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let argsTerakhir: Args | undefined;

  function panggilCallback() {
    timer = undefined;
    const args = argsTerakhir;
    argsTerakhir = undefined;
    if (args !== undefined) callback(...args);
  }

  const debounced = (...args: Args) => {
    argsTerakhir = args;
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(panggilCallback, delay);
  };

  debounced.cancel = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    argsTerakhir = undefined;
  };

  debounced.flush = () => {
    if (timer === undefined) return;
    clearTimeout(timer);
    panggilCallback();
  };

  return debounced;
}
