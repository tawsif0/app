import React from 'react';
import { View, Text, Image } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

const topThree = [
  {
    id: '2',
    name: 'Dylan',
    avatar: 'https://i.pravatar.cc/100?img=2',
    position: 2,
    color: '#C0C0C0', // Silver
  },
  {
    id: '1',
    name: 'Sophia',
    avatar: 'https://i.pravatar.cc/100?img=1',
    position: 1,
    color: '#FFD700', // Gold
  },
  {
    id: '3',
    name: 'Austin',
    avatar: 'https://i.pravatar.cc/100?img=3',
    position: 3,
    color: '#CD7F32', // Bronze
  },
];

const Leaderboard = () => {
  return (
    <View className="flex-row justify-around items-end bg-white pt-6 pb-10">
      {topThree.map((user) => {
        const isCenter = user.position === 1;

        return (
          <View
            key={user.id}
            className={`items-center ${isCenter ? 'mt-0' : 'mt-6'}`}
          >
            {/* Crown for 1st place */}
            {isCenter && (
              <FontAwesome5 name="crown" size={24} color="#FFD700" className="mb-1" />
            )}

            {/* Avatar with border */}
            <View
              className={`rounded-full border-4`}
              style={{
                borderColor: user.color,
                padding: isCenter ? 4 : 2,
              }}
            >
              <Image
                source={{ uri: user.avatar }}
                style={{
                  width: isCenter ? 90 : 70,
                  height: isCenter ? 90 : 70,
                  borderRadius: 999,
                }}
              />
            </View>

            {/* Position Badge - hide if position === 1 */}
            {user.position !== 1 && (
              <View
                className="absolute top-0 right-0 bg-white rounded-full border"
                style={{
                  width: 26,
                  height: 26,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderColor: '#ccc',
                }}
              >
                <Text className="font-bold" style={{ color: user.color }}>
                  {user.position}
                </Text>
              </View>
            )}

            {/* Name */}
            <Text className="mt-2 font-medium text-gray-800">
              {user.name}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

export default Leaderboard;
