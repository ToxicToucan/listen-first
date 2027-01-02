/** One story in French. It is heard like a lesson, or opened on Translate, where each word has its meanings. */

import { router, useLocalSearchParams } from 'expo-router';

import { levels } from '@/domain/course';
import { stories, storyText, type Tale } from '@/domain/course/stories';
import { storyHeard } from '@/state/course';
import { takeToTranslate } from '@/state/desk';
import { LessonView } from '@/ui/lesson-view';
import { Page } from '@/ui/page';
import { Key } from '@/ui/parts';

export default function StoryPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tale = stories.find((one) => one.id === id);
  if (!tale) return <Page title="No story here">{null}</Page>;
  return <Open key={tale.id} tale={tale} />;
}

function Open({ tale }: { tale: Tale }) {
  const next = stories[stories.indexOf(tale) + 1];
  const level = levels.find(({ units }) => units.includes(tale.after))?.name ?? '';
  return (
    <LessonView
      lesson={tale}
      said={`A story, ${level}`}
      says="Hear the story"
      onHeard={() => storyHeard(tale)}>
      <Key
        label="Open on Translate"
        says="Open the story on Translate, where each word has its meanings"
        icon="turn"
        onPress={() =>
          void takeToTranslate(storyText(tale)).then(() =>
            router.navigate({ pathname: '/translate', params: { line: 0 } }),
          )
        }
      />
      {next ? (
        <Key
          label={`Next: ${next.title}`}
          isMain
          isTall
          onPress={() => {
            storyHeard(tale);
            router.setParams({ id: next.id });
          }}
        />
      ) : (
        <Key label="Back to all stories" isMain isTall onPress={() => router.navigate('/stories')} />
      )}
    </LessonView>
  );
}
