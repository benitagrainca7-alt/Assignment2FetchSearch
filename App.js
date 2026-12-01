
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

const API_URL = 'https://www.themealdb.com/api/json/v1/1/';

// SCREEN 1: RECIPE LIST

function HomeScreen({ navigation }) {

  const [search, setSearch] = useState('chicken');
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchMeals = async (query) => {

    if (!query.trim()) {
      setMeals([]);
      setError('');
      return;
    }

    setLoading(true);
    setError('');

    try {

      const response = await fetch(
        `${API_URL}search.php?s=${encodeURIComponent(query.trim())}`
      );

      if (!response.ok) {
        throw new Error('Something went wrong');
      }

      const data = await response.json();

      setMeals(data.meals || []);

    } catch (err) {

      setError('Unable to load recipes. Check your internet connection.');
      setMeals([]);

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    fetchMeals('chicken');
  }, []);

  const renderMeal = ({ item }) => (

    <TouchableOpacity
      style={styles.mealCard}
      onPress={() =>
        navigation.navigate('Details', {
          mealId: item.idMeal,
        })
      }
    >

      <Image
        source={{ uri: item.strMealThumb }}
        style={styles.mealImage}
      />

      <View style={styles.mealInfo}>

        <Text style={styles.mealTitle}>
          {item.strMeal}
        </Text>

        <Text style={styles.mealSubtitle}>
          Tap to see recipe details
        </Text>

      </View>

    </TouchableOpacity>

  );

  return (

    <View style={styles.container}>

      <Text style={styles.heading}>
        Discover Recipes
      </Text>

      <Text style={styles.description}>
        Find delicious meals for every occasion.
      </Text>

      <View style={styles.searchContainer}>

        <TextInput
          style={styles.searchInput}
          placeholder="Search recipes..."
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => fetchMeals(search)}
          returnKeyType="search"
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => fetchMeals(search)}
        >

          <Text style={styles.searchButtonText}>
            Search
          </Text>

        </TouchableOpacity>

      </View>

      {loading && (
        <ActivityIndicator
          size="large"
          color="#E67E22"
          style={{ marginTop: 30 }}
        />
      )}

      {!loading && error !== '' && (
        <Text style={styles.errorText}>
          {error}
        </Text>
      )}

      {!loading && !error && meals.length === 0 && (
        <Text style={styles.emptyText}>
          No recipes found. Try another search!
        </Text>
      )}

      {!loading && !error && (
        <FlatList
          data={meals}
          renderItem={renderMeal}
          keyExtractor={(item) => item.idMeal}
          showsVerticalScrollIndicator={false}
        />
      )}

    </View>

  );
}

// SCREEN 2: RECIPE DETAILS

function DetailsScreen({ route }) {

  const { mealId } = route.params;

  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {

    const fetchDetails = async () => {

      try {

        const response = await fetch(
          `${API_URL}lookup.php?i=${mealId}`
        );

        if (!response.ok) {
          throw new Error('Unable to fetch recipe details');
        }

        const data = await response.json();

        if (!data.meals) {
          throw new Error('Recipe not found');
        }

        setMeal(data.meals[0]);

      } catch (err) {

        setError('Unable to load recipe details.');

      } finally {

        setLoading(false);

      }

    };

    fetchDetails();

  }, [mealId]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#E67E22" />
        <Text style={styles.loadingText}>Loading recipe...</Text>
      </View>
    );
  }

  if (error || !meal) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          {error || 'Recipe not found.'}
        </Text>
      </View>
    );
  }

  return (

    <ScrollView style={styles.container}>

      <Image
        source={{ uri: meal.strMealThumb }}
        style={styles.detailImage}
      />

      <Text style={styles.detailTitle}>
        {meal.strMeal}
      </Text>

      <Text style={styles.detailSubtitle}>
        Category: {meal.strCategory}
      </Text>

      <Text style={styles.detailSubtitle}>
        Area: {meal.strArea}
      </Text>

      <Text style={styles.sectionTitle}>
        Instructions
      </Text>

      <Text style={styles.instructions}>
        {meal.strInstructions}
      </Text>

    </ScrollView>

  );

}

// MAIN APP

export default function App() {

  return (

    <NavigationContainer>

      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#E67E22',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >

        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Recipe Finder' }}
        />

        <Stack.Screen
          name="Details"
          component={DetailsScreen}
          options={{ title: 'Recipe Details' }}
        />

      </Stack.Navigator>

    </NavigationContainer>

  );

}

// STYLES

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFF9F3',
    padding: 18,
  },

  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 15,
  },

  description: {
    fontSize: 15,
    color: '#777777',
    marginTop: 6,
    marginBottom: 20,
  },

  searchContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },

  searchInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
  },

  searchButton: {
    backgroundColor: '#E67E22',
    paddingHorizontal: 17,
    justifyContent: 'center',
    marginLeft: 8,
    borderRadius: 10,
  },

  searchButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  mealCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 15,
    overflow: 'hidden',
    elevation: 2,
  },

  mealImage: {
    width: 110,
    height: 110,
  },

  mealInfo: {
    flex: 1,
    justifyContent: 'center',
    padding: 12,
  },

  mealTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },

  mealSubtitle: {
    fontSize: 12,
    color: '#888888',
    marginTop: 6,
  },

  emptyText: {
    textAlign: 'center',
    marginTop: 35,
    fontSize: 16,
    color: '#777777',
  },

  errorText: {
    textAlign: 'center',
    marginTop: 30,
    fontSize: 16,
    color: 'red',
  },

  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF9F3',
    padding: 20,
  },

  loadingText: {
    marginTop: 12,
    color: '#777777',
  },

  detailImage: {
    width: '100%',
    height: 260,
    borderRadius: 15,
    marginBottom: 20,
  },

  detailTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 10,
  },

  detailSubtitle: {
    fontSize: 15,
    color: '#777777',
    marginBottom: 6,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 12,
    color: '#333333',
  },

  instructions: {
    fontSize: 15,
    lineHeight: 25,
    color: '#555555',
    marginBottom: 25,
  },

});
