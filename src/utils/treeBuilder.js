export function buildNoteTree(items = []) {
  const root = { name: '', path: '', type: 'folder', children: [] };

  const sorted = [...items].sort((a, b) => a.path.localeCompare(b.path, 'pt-BR'));

  for (const item of sorted) {
    const parts = item.path.split('/');
    let current = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;
      const fullPath = parts.slice(0, i + 1).join('/');

      if (isFile) {
        current.children.push({
          name: part.replace(/\.md$/i, ''),
          path: item.path,
          sha: item.sha,
          type: 'file',
        });
      } else {
        let folder = current.children.find(
          (c) => c.type === 'folder' && c.name === part
        );
        if (!folder) {
          folder = {
            name: part,
            path: fullPath,
            type: 'folder',
            children: [],
          };
          current.children.push(folder);
        }
        current = folder;
      }
    }
  }

  function sortChildren(node) {
    node.children.sort((a, b) => {
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
      return a.name.localeCompare(b.name, 'pt-BR');
    });
    node.children.forEach((child) => {
      if (child.type === 'folder') sortChildren(child);
    });
  }

  sortChildren(root);
  return root.children;
}
