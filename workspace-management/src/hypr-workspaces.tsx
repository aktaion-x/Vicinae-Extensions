import {
  Action,
  ActionPanel,
  closeMainWindow,
  Icon,
  List,
  showToast,
  Toast,
  environment,
} from "@vicinae/api";
import { useEffect, useState } from "react";
import { getWorkspaceWindows, switchWorkspace, getActiveWorkspace, WorkspaceWithWindows } from "./utils-hyprland";


export default function SimpleList() {
  const [workspaces, setWorkspaces] = useState<WorkspaceWithWindows[]>([]);
  const [currentWorkspace, setCurrentWorkspace] = useState<null | number>(null);
  const [refresh, setRefresh] = useState(false);
  const [isShowingDetail, setIsShowingDetail] = useState(true);
  const [search, setSearch] = useState<string>("")

  useEffect(() => {
    (async () => {
      const currentWorkspace = await getActiveWorkspace();
      setCurrentWorkspace(currentWorkspace.id);

      const workspaces = await getWorkspaceWindows();
      setWorkspaces(workspaces);

    })()

  }, [refresh])

  // useEffect(() => {
  //   (() => {
  //     if (search.trim() !== "" && Number.isFinite(Number(search))) {
  //       try {
  //         switchWorkspace(Number(search));
  //         setRefresh((prev) => !prev);
  //         closeMainWindow();
  //       } catch (error) {
  //         setRefresh((prev) => !prev);
  //         showToast({
  //           title: "Operation failed",
  //           message: error instanceof Error ? error.message : String(error),
  //           style: Toast.Style.Failure,
  //         });
  //       }
  //     }

  //   })()
  // }, [search])

  useEffect(() => {
    if (search.trim() !== "" && Number.isFinite(Number(search))) {
      const timeout = setTimeout(async () => {
        try {
          switchWorkspace(Number(search));
          setRefresh((prev) => !prev);
          closeMainWindow();
        } catch (error) {
          setRefresh((prev) => !prev);
          showToast({
            title: "Operation failed",
            message: error instanceof Error ? error.message : String(error),
            style: Toast.Style.Failure,
          });
        }
      }, 150);

      // Cancel the timer if the user types again.
      return () => clearTimeout(timeout);
    }
  }, [search]);

  return (
    <List
      searchBarPlaceholder="1, 2, 3..."
      isShowingDetail={isShowingDetail}
      onSearchTextChange={(text) => {
        setSearch(text);
        return text;
      }}
    >
      {workspaces.map((w) => {
        const iconsArray = w.clients.map((window) => window.icon).map(i => (i ? { icon: i } : { icon: `${environment.assetsPath}/app-window.svg` }));;
        return (<List.Item
          title={w.name}
          key={w.id}
          subtitle={w.windows ? `${w.windows} window(s)` : 'empty'} active={w.id === currentWorkspace}
          icon={Icon.AppWindowGrid3x3}
          accessories={iconsArray}
          detail={
            <List.Item.Detail markdown={`${w.clients.map(window => {
              return `<img src="${window.icon || `${environment.assetsPath}/app-window.svg`}" width="16" height="16" /> - ${window.title}\n\n`;
            }).join('')}`} />
          }
          actions={
            <ActionPanel>
              <Action title="Switch to workspace" onAction={async () => {
                try {
                  switchWorkspace(w.id);
                  setRefresh((prev) => !prev);
                  closeMainWindow();
                } catch (error) {
                  setRefresh((prev) => !prev);
                  showToast({
                    title: "Operation failed",
                    message: error instanceof Error ? error.message : String(error),
                    style: Toast.Style.Failure,
                  });
                }
              }} />
              <Action title={`${isShowingDetail ? 'Hide' : 'Show'} details`} onAction={() => setIsShowingDetail(prev => !prev)} shortcut={{ modifiers: ['ctrl'], key: 'e' }} />
            </ActionPanel>
          } />
        )
      })}
    </List>
  );
}

