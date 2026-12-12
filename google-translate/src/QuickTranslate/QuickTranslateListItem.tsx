import { useState } from "react";
import { ActionPanel, Detail, List } from "@raycast/api";
import { supportedLanguagesByCode } from "../languages";
import { SimpleTranslateResult } from "../simple-translate";
import { ConfigurableCopyPasteActions, OpenOnGoogleTranslateWebsiteAction, ToggleFullTextAction } from "../actions";

export function QuickTranslateListItem(props: {
  debouncedText: string;
  result: SimpleTranslateResult;
  isShowingDetail: boolean;
  setIsShowingDetail: (isShowingDetail: boolean) => void;
  originalSourceLanguage: string;
}) {
  const langFrom = supportedLanguagesByCode[props.result.langFrom];
  const langTo = supportedLanguagesByCode[props.result.langTo];

  const pronunciationMarkdown = props.result.pronunciationText
    ? `\`\`\`\n${props.result.pronunciationText}\n\`\`\`\n\n`
    : "";


  return (
    <List />
  );

}
