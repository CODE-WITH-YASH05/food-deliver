import { useEffect, useState } from "react";

import {
  getCategories,
  getFoods,
} from "../api/food";

const useCategory = () => {

  // =====================================
  // STATES
  // =====================================

  const [categories, setCategories] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(null);

  // =====================================
  // FETCH DATA
  // =====================================

  useEffect(() => {

    const fetchCategories =
      async () => {

        try {

          setLoading(true);

          // ===============================
          // API CALLS
          // ===============================

          const [

            categoryResponse,

            foodResponse,

          ] = await Promise.all([

            getCategories(),

            getFoods(),
          ]);

          // ===============================
          // CATEGORY DATA
          // ===============================

          const categoryData =

            categoryResponse.data.data ||

            categoryResponse.data ||

            [];

          // ===============================
          // FOOD DATA
          // ===============================

          const foodsData =

            foodResponse.data.data ||

            foodResponse.data ||

            [];

          // ===============================
          // ACTIVE CATEGORIES
          // ===============================

          const activeCategories =

            Array.isArray(categoryData)

              ? categoryData.filter(
                  cat =>
                    cat.is_active !==
                    false
                )

              : [];

          // ===============================
          // ADD ITEM COUNT
          // ===============================

          const categoriesWithCount =

            activeCategories.map(cat => {

              const itemCount =

                foodsData.filter(food => {

                  // =======================
                  // CATEGORY ID
                  // =======================

                  const foodCategoryId =

                    typeof food.category ===
                    "object"

                      ? food.category?.id

                      : food.category;

                  return (

                    Number(
                      foodCategoryId
                    ) ===
                    Number(cat.id)

                    &&

                    food.is_available ===
                    true
                  );

                }).length;

              return {

                ...cat,

                itemCount,
              };
            });

          // ===============================
          // SAVE
          // ===============================

          setCategories(
            categoriesWithCount
          );

          console.log(
            "Categories:",
            categoriesWithCount
          );

        } catch (err) {

          console.error(
            "Category Error:",
            err
          );

          setError(err.message);

        } finally {

          setLoading(false);
        }
      };

    fetchCategories();

  }, []);

  // =====================================
  // RETURN
  // =====================================

  return {

    categories,

    loading,

    error,
  };
};

export default useCategory;