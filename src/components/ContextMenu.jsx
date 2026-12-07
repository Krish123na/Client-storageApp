function ContextMenu({
  item,
  contextMenuPos,
  isUploadingItem,
  handleCancelUpload,
  handleDeleteFile,
  handleDeleteDirectory,
  openRenameModal,
  openShareModal,
  BASE_URL,
}) {
  if (item.isDirectory) {
    return (
      <div
        className="context-menu"
        style={{ top: contextMenuPos.y, left: contextMenuPos.x }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="context-menu-item"
          onClick={() => openRenameModal("directory", item.id, item.name)}
        >
          Rename
        </div>
        <div
          className="context-menu-item"
          onClick={() => handleDeleteDirectory(item.id)}
        >
          Delete
        </div>
      </div>
    );
  }

  if (isUploadingItem && item.isUploading) {
    return (
      <div
        className="context-menu"
        style={{ top: contextMenuPos.y, left: contextMenuPos.x }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="context-menu-item"
          onClick={() => handleCancelUpload(item.id)}
        >
          Cancel
        </div>
      </div>
    );
  }

  return (
    <div
      className="context-menu"
      style={{ top: contextMenuPos.y, left: contextMenuPos.x }}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className="context-menu-item"
        onClick={() => openShareModal(item)}
      >
        Share
      </div>
      <div
        className="context-menu-item"
        onClick={() =>
          (window.location.href = `${BASE_URL}/file/${item.id}?action=download`)
        }
      >
        Download
      </div>
      <div
        className="context-menu-item"
        onClick={() => openRenameModal("file", item.id, item.name)}
      >
        Rename
      </div>
      <div
        className="context-menu-item"
        onClick={() => handleDeleteFile(item.id)}
      >
        Delete
      </div>
    </div>
  );
}

export default ContextMenu;
