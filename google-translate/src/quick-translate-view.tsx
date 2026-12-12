import { Action, ActionPanel, Detail, LaunchProps, List } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { ReactElement, useState } from "react";
import { LanguageDropdown } from "./QuickTranslate/LanguageDropdown";
import { QuickTranslateListItem } from "./QuickTranslate/QuickTranslateListItem";
import {
  TRANSLATE_DEBOUNCE_MS,
  useDebouncedValue,
  usePreferences,
  useSourceLanguage,
  useTargetLanguages,
  useTextState,
} from "./hooks";
import { multiTranslate } from "./simple-translate";
import { ConfigurableCopyPasteActions, OpenOnGoogleTranslateWebsiteAction, ToggleFullTextAction } from "./actions";
import { supportedLanguagesByCode } from "./languages";

type QuickTranslateContext = { text: string; requestId: string };

export default function QuickTranslate(props: LaunchProps<{ launchContext: QuickTranslateContext }>): ReactElement {
  const [sourceLanguage] = useSourceLanguage();
  const [targetLanguages] = useTargetLanguages();
  const { proxy, prioritizeCrossLanguage } = usePreferences();
  const [isShowingDetail, setIsShowingDetail] = useState(true);
  const [text, setText] = useTextState(props.launchContext);
  const debouncedText = useDebouncedValue(text, TRANSLATE_DEBOUNCE_MS).trim();
  const [fullView, setFullView] = useState(true);
  const [textSize, setTextSize] = useState(5);

  const { data: results, isLoading } = usePromise(
    async (txt, src, targets) => {
      if (!txt) return [];
      return await multiTranslate(txt, { langFrom: src, langTo: targets, proxy, prioritizeCrossLanguage });
    },
    [debouncedText, sourceLanguage, targetLanguages],
  );
  if (debouncedText && results) {
    const result = results[0];
    const langFrom = supportedLanguagesByCode[result.langFrom];
    const langTo = supportedLanguagesByCode[result.langTo];
    if (fullView) {
      return (
        <Detail
          markdown={`<font size="${textSize}"><b>${result.translatedText}</b></font>`}
          actions={
            <ActionPanel>
              <ActionPanel.Section>
                <Action title="toggle view" shortcut={{ key: 'e', modifiers: ['ctrl'] }} onAction={() => setFullView(value => !value)} />
                <Action title="increase text size" shortcut={{ key: '+', modifiers: ['ctrl'] }} onAction={() => setTextSize(value => value + 1)} />
                <Action title="decrease text size" shortcut={{ key: '-', modifiers: ['ctrl'] }} onAction={() => setTextSize(value => value - 1)} />
                <ConfigurableCopyPasteActions defaultActionsPrefix="Translation" value={result.translatedText} />
                <ToggleFullTextAction onAction={() => setIsShowingDetail(!isShowingDetail)} />
                <OpenOnGoogleTranslateWebsiteAction translationText={debouncedText} translation={result} />
              </ActionPanel.Section>
            </ActionPanel>
          }
        />
      );
    } else {
      return (
        <List
          searchBarPlaceholder="Enter text to translate"
          searchText={text}
          onSearchTextChange={setText}
          isLoading={isLoading}
          isShowingDetail={isShowingDetail}
          searchBarAccessory={<LanguageDropdown />}
        >
          <List.Item
            title={`Translation`}
            detail={
              <List.Item.Detail
                markdown={`<font size="${textSize}"><b>${result.translatedText}</b></font>`}
                metadata={
                  <List.Item.Detail.Metadata>
                    <List.Item.Detail.Metadata.TagList title="Source Language">
                      {sourceLanguage === "auto" && (
                        <List.Item.Detail.Metadata.TagList.Item text={supportedLanguagesByCode.auto.name} color={"#FECD57"} />
                      )}
                      <List.Item.Detail.Metadata.TagList.Item text={langFrom.name} color={"#A0D468"} />
                    </List.Item.Detail.Metadata.TagList>
                    <List.Item.Detail.Metadata.TagList title="Target Language">
                      <List.Item.Detail.Metadata.TagList.Item text={langTo.name} color={"#B3A5EF"} />
                    </List.Item.Detail.Metadata.TagList>
                  </List.Item.Detail.Metadata>
                }
              />
            }
            actions={
              <ActionPanel>
                <ActionPanel.Section>
                  <Action title="toggle view" shortcut={{ key: 'e', modifiers: ['ctrl'] }} onAction={() => setFullView(value => !value)} />
                  <Action title="increase text size" shortcut={{ key: '+', modifiers: ['ctrl'] }} onAction={() => setTextSize(value => value + 1)} />
                  <Action title="decrease text size" shortcut={{ key: '-', modifiers: ['ctrl'] }} onAction={() => setTextSize(value => value - 1)} />
                  <ConfigurableCopyPasteActions defaultActionsPrefix="Translation" value={result.translatedText} />
                  <ToggleFullTextAction onAction={() => setIsShowingDetail(!isShowingDetail)} />
                  <OpenOnGoogleTranslateWebsiteAction translationText={debouncedText} translation={result} />
                </ActionPanel.Section>
              </ActionPanel>
            }
          />

        </List>

      );
    }
  }
  else {
    return (<List />)
  }
}
