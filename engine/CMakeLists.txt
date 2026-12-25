cmake_minimum_required(VERSION 3.22)

project(agendai_engine VERSION 0.1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)
set(KVLITE_BUILD_APP OFF)
set(KVLITE_BUILD_TESTS OFF)

include(FetchContent)

FetchContent_Declare(kvlite
  GIT_REPOSITORY https://github.com/RalphKahkedjian/kvlite
  GIT_TAG        v1.1.0
  GIT_SHALLOW    TRUE
)

FetchContent_Declare(pybind11
  GIT_REPOSITORY https://github.com/pybind/pybind11
  GIT_TAG        v3.1.0
  GIT_SHALLOW    TRUE
)

set(PYBIND11_FINDPYTHON ON)
set(CMAKE_POSITION_INDEPENDENT_CODE ON)
FetchContent_MakeAvailable(kvlite pybind11)
pybind11_add_module(kvlite bindings.cpp)
target_link_libraries(kvlite PRIVATE kvlite::core)

