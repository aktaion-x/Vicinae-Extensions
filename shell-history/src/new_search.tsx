import {
  Action,
  ActionPanel,
  Color,
  Icon,
  List,
  LocalStorage,
  Alert,
  confirmAlert,
  showToast,
  useNavigation,
  showHUD,
  BrowserExtension
} from "@vicinae/api";
import { readFile } from 'node:fs/promises'
import { useEffect, useState } from "react";
// import { readZshHistory, searchCommands, timeAgo } from "./new_utils";
// import {} from 'zhistory-ui'
import { readZHistory } from 'zhistory-ui/fs'
import { parseZHistory, type ZHistoryLine } from 'zhistory-ui'

export default function NewSearch() {
  useEffect(() => {
    (async () => {
      // const historyText = readZHistory()
    })()
  }, [])
  return (
    <List>
      <List.Item title="=" />
    </List>
  )
}