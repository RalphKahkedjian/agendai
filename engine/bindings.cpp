#include <pybind11/pybind11.h>
#include <pybind11/stl.h>

#include <kvlite/persistent_store.hpp>
#include <pybind11/stl/filesystem.h>

namespace py = pybind11;

PYBIND11_MODULE(kvlite, m) {
  py::class_<kvlite::PersistentStore>(m, "PersistentStore")
    .def(py::init<std::filesystem::path>())
    .def("set", &kvlite::PersistentStore::set)
    .def("get", &kvlite::PersistentStore::get)
    .def("remove", &kvlite::PersistentStore::remove)
    .def("size", &kvlite::PersistentStore::size)
    .def("keys_with_prefix", &kvlite::PersistentStore::keysWithPrefix)
    .def("compact", &kvlite::PersistentStore::compact);
}