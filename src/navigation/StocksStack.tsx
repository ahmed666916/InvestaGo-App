import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import StocksScreen from '../screens/stocks/StocksScreen';
import StockDetailScreen from '../screens/stocks/StockDetailScreen';

const Stack = createStackNavigator();

export default function StocksStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="StocksList" component={StocksScreen} />
            <Stack.Screen name="StockDetail" component={StockDetailScreen} />
        </Stack.Navigator>
    );
}
