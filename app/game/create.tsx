import { Ionicons } from '@expo/vector-icons';
import * as Crypto from 'expo-crypto';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  GameModeBadge,
  PlayerAvatar,
  SectionTitle,
  SuitIcon,
  SuitRow,
} from '../../src/components';
import { FormField } from '../../src/components/Form';
import { validateDeck } from '../../src/domain/gameRules';
import { useAppTheme } from '../../src/hooks/useAppTheme';
import type { GamePlayerInput } from '../../src/models';
import { createGame } from '../../src/services/gameService';
import { loadKnownPlayerNames } from '../../src/services/localGameStore';
import { useAuthStore } from '../../src/stores/authStore';
import { fonts, letterSpacing } from '../../src/theme';

export default function CreateGameScreen() {
  const { colors } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const [name, setName] = useState(
    `Judgment Game · ${new Intl.DateTimeFormat('en', {
      day: 'numeric',
      month: 'short',
    }).format(new Date())}`,
  );
  const [playerName, setPlayerName] = useState('');
  const [players, setPlayers] = useState<GamePlayerInput[]>([]);
  const [savedNames, setSavedNames] = useState<string[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [aceHolder, setAceHolder] = useState<string | null>(null);
  const [startingCards, setStartingCards] = useState('10');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const cards = Number(startingCards);
  const deck = useMemo(() => validateDeck(players.length, cards), [players.length, cards]);

  useEffect(() => {
    if (!players.length && !playerName && profile?.displayName)
      setPlayerName(profile.displayName);
  }, [profile?.displayName, playerName, players.length]);
  useEffect(() => {
    if (user?.uid) void loadKnownPlayerNames(user.uid).then(setSavedNames);
  }, [user?.uid]);

  const addPlayer = (value = playerName) => {
    const clean = value.trim();
    if (!clean || clean.length > 20)
      return setError('Player names must be 1–20 characters.');
    if (players.length >= 10)
      return setError('A scorecard supports up to 10 players.');
    if (
      players.some(
        (player) => player.displayName.toLowerCase() === clean.toLowerCase(),
      )
    )
      return setError('That player is already at the table.');
    const isFirstRegistered = players.length === 0 && Boolean(user?.uid);
    setPlayers((current) => [
      ...current,
      {
        id: isFirstRegistered
          ? `p_${user!.uid}`
          : `p_${Crypto.randomUUID()}`,
        type: isFirstRegistered ? 'registered' : 'guest',
        linkedUid: isFirstRegistered ? user!.uid : null,
        displayName: clean,
        usernameSnapshot: isFirstRegistered
          ? profile?.username ?? null
          : null,
        avatarType: isFirstRegistered
          ? profile?.avatarType ?? 'initials'
          : 'initials',
        avatarValue: clean,
        seatIndex: current.length,
        joined: true,
        ratedParticipant: false,
      },
    ]);
    setSavedNames((current) =>
      current.some((saved) => saved.toLowerCase() === clean.toLowerCase())
        ? current
        : [clean, ...current],
    );
    setPlayerName('');
    setShowSaved(false);
    setError('');
  };

  const removePlayer = (playerId: string) => {
    setPlayers((current) =>
      current
        .filter((player) => player.id !== playerId)
        .map((player, index) => ({ ...player, seatIndex: index })),
    );
    if (aceHolder === playerId) setAceHolder(null);
  };
  const movePlayer = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= players.length) return;
    setPlayers((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next.map((player, seatIndex) => ({ ...player, seatIndex }));
    });
  };
  const submit = async () => {
    const cleanName = name.trim();
    if (!cleanName) return setError('Give the game a name.');
    if (!players.length)
      return setError('Add at least one player name.');
    if (players.length > 1 && !aceHolder)
      return setError('Select who has the Ace of Spades.');
    if (!deck.valid)
      return setError('Choose a whole number of cards that fits the 52-card deck.');
    setLoading(true);
    setError('');
    try {
      const result = await createGame({
        name: cleanName,
        mode: 'casual',
        startingCards: cards,
        players,
        firstStarterPlayerId: aceHolder ?? players[0]?.id,
      });
      router.replace(`/game/${result.gameId}`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'The game could not be started.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 56,
        gap: 16,
        maxWidth: 720,
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <AppHeader
        title="Set the table"
        subtitle="Local scorecard · all the good stuff, none of the waiting."
        back
      />

      {/* Hero Card */}
      <View
        style={{
          overflow: 'hidden',
          backgroundColor: colors.primarySoft,
          borderRadius: 24,
          padding: 22,
          gap: 10,
          position: 'relative',
        }}
      >
        <View style={{ position: 'absolute', right: 20, top: 20, opacity: 0.1 }}>
          <SuitIcon suit="diamond" size={100} color={colors.gold} />
        </View>
        <Text
          style={{
            color: colors.gold,
            fontFamily: fonts.extraBold,
            fontSize: 11,
            letterSpacing: letterSpacing.ultraWide,
          }}
        >
          NEW GAME
        </Text>
        <Text
          style={{
            color: colors.cream,
            fontFamily: fonts.display,
            fontSize: 32,
            lineHeight: 38,
            maxWidth: '78%',
          }}
        >
          A good call starts with a good table.
        </Text>
        <Text
          style={{
            color: colors.secondary,
            fontFamily: fonts.medium,
            lineHeight: 20,
            maxWidth: '86%',
          }}
        >
          Add the crew, set the card count, choose the first starter, and you
          are ready.
        </Text>
      </View>

      {/* Game Details */}
      <Card style={{ gap: 14 }}>
        <SectionTitle>Game details</SectionTitle>
        <FormField
          label="GAME NAME"
          value={name}
          onChangeText={setName}
          maxLength={50}
        />
      </Card>

      {/* Build the Table */}
      <Card style={{ gap: 14 }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <SectionTitle>Build the table</SectionTitle>
          <Badge
            label={`${players.length}/10 PLAYERS`}
            tone={players.length ? 'gold' : 'warning'}
          />
        </View>
        <FormField
          label="PLAYER NAME"
          value={playerName}
          onChangeText={setPlayerName}
          maxLength={20}
          placeholder="Type a new name"
          autoCapitalize="words"
          onSubmitEditing={() => addPlayer()}
        />
        <Button
          label="Add to table"
          variant="secondary"
          icon="person-add-outline"
          onPress={() => addPlayer()}
          disabled={players.length >= 10}
        />
        <Pressable
          onPress={() => setShowSaved((value) => !value)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 2,
          }}
        >
          <View>
            <Text
              style={{
                color: colors.cream,
                fontFamily: fonts.bold,
              }}
            >
              Played before?
            </Text>
            <Text
              style={{
                color: colors.secondary,
                fontFamily: fonts.medium,
                fontSize: 12,
                marginTop: 2,
              }}
            >
              Pick a saved name instead of typing it again.
            </Text>
          </View>
          <Ionicons
            name={showSaved ? 'chevron-up' : 'chevron-down'}
            size={21}
            color={colors.gold}
          />
        </Pressable>
        {showSaved && (
          <View
            style={{
              borderRadius: 16,
              padding: 12,
              backgroundColor: `${colors.gold}08`,
              gap: 9,
              borderWidth: 1,
              borderColor: `${colors.gold}15`,
            }}
          >
            {savedNames.length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {savedNames.map((saved) => (
                  <Pressable
                    key={saved}
                    onPress={() => addPlayer(saved)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      borderWidth: 1,
                      borderColor: `${colors.gold}25`,
                      borderRadius: 999,
                      paddingVertical: 7,
                      paddingHorizontal: 12,
                      backgroundColor: colors.surface,
                    }}
                  >
                    <PlayerAvatar name={saved} size={22} />
                    <Text
                      style={{
                        color: colors.cream,
                        fontFamily: fonts.bold,
                        fontSize: 12,
                      }}
                    >
                      {saved}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text
                style={{
                  color: colors.secondary,
                  fontFamily: fonts.medium,
                }}
              >
                Names from completed or in-progress local games will appear
                here.
              </Text>
            )}
          </View>
        )}
      </Card>

      {/* Seating Order */}
      <Card style={{ gap: 12 }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <SectionTitle>Seating order</SectionTitle>
          <Text
            style={{
              color: colors.secondary,
              fontFamily: fonts.medium,
              fontSize: 12,
            }}
          >
            Tap arrows to rotate seats
          </Text>
        </View>
        {players.length ? (
          players.map((player, index) => (
            <View
              key={player.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                paddingVertical: 8,
                borderBottomWidth: index === players.length - 1 ? 0 : 1,
                borderBottomColor: colors.border,
              }}
            >
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: `${colors.gold}15`,
                  borderWidth: 1,
                  borderColor: `${colors.gold}25`,
                }}
              >
                <Text
                  style={{
                    color: colors.gold,
                    fontFamily: fonts.bold,
                    fontSize: 12,
                  }}
                >
                  {index + 1}
                </Text>
              </View>
              <PlayerAvatar name={player.displayName} size={40} />
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: colors.cream,
                    fontFamily: fonts.bold,
                  }}
                >
                  {player.displayName}
                </Text>
                <Text
                  style={{
                    color: colors.secondary,
                    fontFamily: fonts.medium,
                    fontSize: 12,
                  }}
                >
                  {player.type === 'registered' ? 'Scorekeeper' : 'At the table'}
                </Text>
              </View>
              <Pressable
                onPress={() => movePlayer(index, -1)}
                disabled={index === 0}
                hitSlop={9}
              >
                <Ionicons
                  name="arrow-up"
                  size={19}
                  color={index === 0 ? colors.border : colors.gold}
                />
              </Pressable>
              <Pressable
                onPress={() => movePlayer(index, 1)}
                disabled={index === players.length - 1}
                hitSlop={9}
              >
                <Ionicons
                  name="arrow-down"
                  size={19}
                  color={
                    index === players.length - 1
                      ? colors.border
                      : colors.gold
                  }
                />
              </Pressable>
              <Pressable
                onPress={() => removePlayer(player.id)}
                hitSlop={9}
              >
                <Ionicons
                  name="close-circle-outline"
                  size={21}
                  color={colors.error}
                />
              </Pressable>
            </View>
          ))
        ) : (
          <Text
            style={{
              color: colors.secondary,
              fontFamily: fonts.medium,
            }}
          >
            Start by adding everyone who is playing.
          </Text>
        )}
      </Card>

      {/* First Starter */}
      <Card
        style={{
          gap: 12,
          borderColor: aceHolder ? `${colors.gold}40` : colors.border,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: `${colors.gold}15`,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <SuitIcon suit="spade" size={26} color={colors.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <SectionTitle>First starter</SectionTitle>
            <Text
              style={{
                color: colors.secondary,
                fontFamily: fonts.medium,
                fontSize: 12,
                marginTop: 2,
              }}
            >
              Who has the Ace of Spades?
            </Text>
          </View>
        </View>
        {players.length > 1 ? (
          <View style={{ gap: 8 }}>
            {players.map((player) => (
              <Pressable
                key={player.id}
                onPress={() => setAceHolder(player.id)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  padding: 12,
                  borderRadius: 14,
                  borderWidth: 1.5,
                  borderColor:
                    aceHolder === player.id
                      ? colors.gold
                      : colors.border,
                  backgroundColor:
                    aceHolder === player.id
                      ? `${colors.gold}10`
                      : colors.surface,
                }}
              >
                <PlayerAvatar name={player.displayName} size={36} />
                <Text
                  style={{
                    color: colors.cream,
                    fontFamily: fonts.bold,
                    flex: 1,
                  }}
                >
                  {player.displayName}
                </Text>
                {aceHolder === player.id && (
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color={colors.gold}
                  />
                )}
              </Pressable>
            ))}
          </View>
        ) : (
          <Text
            style={{
              color: colors.secondary,
              fontFamily: fonts.medium,
            }}
          >
            {players.length === 1
              ? 'The only player starts this round.'
              : 'Add players to select the first starter.'}
          </Text>
        )}
      </Card>

      {/* Round Settings */}
      <Card style={{ gap: 14 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <SectionTitle>Round settings</SectionTitle>
          <GameModeBadge mode="casual" />
        </View>
        <FormField
          label="CARDS EACH IN ROUND ONE"
          value={startingCards}
          onChangeText={(value) =>
            setStartingCards(value.replace(/\D/g, ''))
          }
          keyboardType="number-pad"
          placeholder="10"
        />
        <SuitRow size={24} />
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 9,
          }}
        >
          {[
            ['Players', players.length],
            ['Cards each', cards || 0],
            ['Cards used', deck.cardsUsed],
            ['Left aside', deck.cardsAside],
            ['Rounds', cards || 0],
          ].map(([label, value]) => (
            <View
              key={String(label)}
              style={{
                minWidth: '30%',
                flexGrow: 1,
                borderRadius: 14,
                padding: 12,
                backgroundColor: colors.elevated,
                borderWidth: 1,
                borderColor: `${colors.gold}08`,
              }}
            >
              <Text
                style={{
                  color: colors.secondary,
                  fontFamily: fonts.bold,
                  fontSize: 10,
                  letterSpacing: letterSpacing.ultraWide,
                }}
              >
                {label}
              </Text>
              <Text
                style={{
                  color: colors.cream,
                  fontFamily: fonts.extraBold,
                  fontSize: 20,
                  marginTop: 2,
                }}
              >
                {value}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      {error ? (
        <Text
          style={{
            color: colors.error,
            fontFamily: fonts.medium,
            lineHeight: 20,
          }}
        >
          {error}
        </Text>
      ) : null}
      <Button
        label="Deal the first round"
        icon="sparkles-outline"
        loading={loading}
        onPress={submit}
      />
    </ScrollView>
  );
}
