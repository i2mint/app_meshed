> built 2026-12-24 03:07 UTC from 8b0e0c8 (master) · app_meshed 0.0.4. Details: build_info.json

# index.html.md

# app_meshed

**HTTP services and frontend for meshed operations**

A modular, source-keyed architecture for DAG construction, data storage, and stream visualization built on the i2mint ecosystem (`meshed`, `dol`, `i2`, `creek`, `ju`, `qh`).

## Overview

`app_meshed` provides a web-based platform to:

- Compose and execute `meshed` DAGs through a visual interface
- Access data through flat, key-value interfaces (source-keyed architecture)
- Visualize multi-dimensional time-series streams
- Generate forms automatically from function signatures

## Architecture

### Core Philosophy

**Source-Keyed Data:** All data is accessed via flat, key-value interfaces (Mappings) provided by `dol`.

**Interface-First:** Python functions are the source of truth. Their signatures (`i2`) drive frontend forms (`ju` + RJSF) and API endpoints.

### The Stack

- **Storage Layer:** `dol` - Abstracts local files, S3, or DBs into dict-like interfaces
- **Logic Layer:** `meshed` - DAGs and Slabs for workflow composition
- **Stream Layer:** `creek` - Time-series data with `[bt:tt]` slicing
- **Adaptation Layer:** `i2` - Function signature introspection, `ju` - JSON Schema generation
- **Service Layer:** FastAPI - HTTP endpoints for all operations
- **Frontend:** React + React Flow (visual graphs) + RJSF (forms)  *(to be implemented)*

## Installation

```bash
# Clone the repository
git clone https://github.com/i2mint/app_meshed.git
cd app_meshed

# Install dependencies
pip install -e .

# Or install with development dependencies
pip install -e ".[dev]"
```

## Quick Start

### Running the Server

```bash
# Start the server (default: http://0.0.0.0:8000)
python -m app_meshed.cli

# Custom port and data directory
python -m app_meshed.cli --port 8080 --data-path /path/to/data

# Enable auto-reload for development
python -m app_meshed.cli --reload --debug
```

### API Documentation

Once the server is running, visit:

- **Interactive API Docs:** http://localhost:8000/docs
- **Alternative Docs:** http://localhost:8000/redoc

### Basic Usage Examples

#### 1. List Available Functions

```bash
curl http://localhost:8000/functions
```

#### 2. Get Function Schema (for form generation)

```bash
curl http://localhost:8000/schema/function/add
```

#### 3. Execute a Simple DAG

```bash
curl -X POST http://localhost:8000/dag/execute \
  -H "Content-Type: application/json" \
  -d '{
    "dag_config": {
      "name": "simple_add",
      "nodes": [
        {"id": "add_node", "function": "add"}
      ],
      "edges": []
    },
    "inputs": {
      "add_node": {"a": 5, "b": 3}
    }
  }'
```

#### 4. Access Time-Series Data

```bash
# List available streams
curl http://localhost:8000/streams

# Slice a stream by time range [bt:tt]
curl "http://localhost:8000/streams/audio_sample/slice?bt=0.0&tt=1.0"

# Get synchronized multi-channel data
curl -X POST http://localhost:8000/streams/multi-channel/slice \
  -H "Content-Type: application/json" \
  -d '{
    "channel_ids": ["sensor_accel_x", "sensor_accel_y"],
    "bt": 0.0,
    "tt": 5.0
  }'
```

## Project Structure

```default
app_meshed/
├── app_meshed/
│   ├── api/
│   │   ├── main.py          # FastAPI application
│   │   └── startup.py       # Initialization tasks
│   ├── stores/
│   │   └── root_store.py    # Unified dol-based storage
│   ├── services/
│   │   ├── function_registry.py  # Function introspection (i2)
│   │   ├── schema_service.py     # JSON Schema generation (ju)
│   │   ├── dag_service.py        # DAG serialization/execution (meshed)
│   │   └── stream_service.py     # Stream slicing (creek)
│   └── utils/
│       └── example_functions.py  # Sample functions for DAG composition
├── data/                    # Default data directory (gitignored)
│   ├── raw_data/           # Binary blobs (audio, sensor data)
│   ├── functions/          # Saved functions (pickled)
│   ├── meshes/             # DAG configurations (JSON)
│   └── configs/            # Application configs (JSON)
└── pyproject.toml
```

## API Endpoints

### Store API (Phase I)

- `GET /store/list` - List all available stores
- `GET /store/{store_name}/keys` - List keys in a store
- `GET /store/{store_name}/{key}` - Get an item from a store
- `PUT /store/{store_name}/{key}` - Store an item
- `DELETE /store/{store_name}/{key}` - Delete an item

### Function API (Phase I)

- `GET /functions` - List all registered functions
- `GET /functions/{name}/metadata` - Get function metadata

### Schema API (Phase I & II)

- `GET /schema/function/{name}` - Get JSON Schema for a function’s parameters
- `POST /schema/object` - Generate schema from an object
- `GET /schema/dag-config` - Get DAG configuration schema

### DAG API (Phase II)

- `POST /dag/execute` - Execute a DAG from JSON config
- `POST /dag/validate` - Validate DAG config without executing
- `GET /dag/examples` - Get example DAG configurations

### Stream API (Phase III)

- `GET /streams` - List all registered streams
- `GET /streams/{id}/metadata` - Get stream metadata
- `GET /streams/{id}/slice?bt=0&tt=10` - Slice stream by time range
- `POST /streams/multi-channel/slice` - Get synchronized multi-channel data
- `POST /streams/multi-channel/info` - Get multi-channel metadata

## Development Phases

### Phase I: Store Explorer ✅

- Unified dol-based storage interface
- Function registry with i2 signatures
- HTTP service with store CRUD operations
- Schema generation with ju

### Phase II: Mesh Maker (DAG Builder) ✅

- DAG JSON serialization/deserialization
- Schema endpoints for function parameters
- DAG execution and validation
- Example DAG configurations

### Phase III: Multi-Channel Viewer ✅

- Stream abstraction with creek
- [bt:tt] time-based slicing
- Multi-channel synchronization
- Sample stream generation

### Next Steps (Frontend)

- React-based Store Browser UI
- React Flow canvas for visual DAG composition
- RJSF forms for node configuration
- Plotly/Chart.js for stream visualization

## Key Concepts

### Source-Keyed Architecture

All data sources are accessed through a uniform Mapping interface:

```python
from app_meshed.stores.root_store import create_default_root_store

root = create_default_root_store()
root.meshes["my_dag"] = {"nodes": [...], "edges": [...]}
config = root.configs["app_settings"]
```

### Function Signatures Drive Everything

Functions registered in the system are introspected using `i2`, and their schemas are generated with `ju`:

```python
def process(audio: np.ndarray, gain: float = 1.0) -> np.ndarray:
    """Apply gain to audio signal."""
    return audio * gain
```

This automatically generates:

- API endpoint: `/schema/function/process`
- JSON Schema for RJSF forms
- Parameter metadata for the frontend

### Time-Based Slicing with [bt:tt]

Stream data is accessed using time ranges:

```python
stream = stream_registry.get("audio_sample")
chunk = stream[0.5:1.5]  # Get data from 0.5s to 1.5s
```

## Contributing

See the main [i2mint organization](https://github.com/i2mint) for contribution guidelines.

## License

MIT


# api.html.md

# API reference

| [`app_meshed`](_autosummary/app_meshed.html.md#module-app_meshed)   | app_meshed: HTTP services and frontend for meshed operations.   |
|---------------------------------------------------------------------------------|-----------------------------------------------------------------|


# _autosummary/app_meshed.html.md

# app_meshed

app_meshed: HTTP services and frontend for meshed operations.

This package provides a modular, source-keyed architecture for:

- DAG construction and execution (meshed)
- Data storage and access (dol)
- Stream visualization (creek, slabs)
- Function introspection and form generation (i2, ju)
- HTTP service layer (qh, fastapi)

### Modules

| [`api`](_autosummary/app_meshed.api.html.md#module-app_meshed.api)           |                                        |
|--------------------------------------------------------------------------------------|----------------------------------------|
| [`cli`](_autosummary/app_meshed.cli.html.md#module-app_meshed.cli)           | CLI for running the app_meshed server. |
| [`models`](_autosummary/app_meshed.models.html.md#module-app_meshed.models)     |                                        |
| [`services`](_autosummary/app_meshed.services.html.md#module-app_meshed.services) |                                        |
| [`stores`](_autosummary/app_meshed.stores.html.md#module-app_meshed.stores)     |                                        |
| [`utils`](_autosummary/app_meshed.utils.html.md#module-app_meshed.utils)       |                                        |


# _autosummary/app_meshed.api.html.md

# app_meshed.api

### Modules

| [`main`](_autosummary/app_meshed.api.main.html.md#module-app_meshed.api.main)       | Main FastAPI application for app_meshed.   |
|----------------------------------------------------------------------------------------|--------------------------------------------|
| [`startup`](_autosummary/app_meshed.api.startup.html.md#module-app_meshed.api.startup) | Startup initialization for app_meshed.     |


# _autosummary/app_meshed.api.main.html.md

# app_meshed.api.main

Main FastAPI application for app_meshed.

This module provides the HTTP API for:

- Store browsing and CRUD operations
- Function introspection and schema generation
- DAG composition and execution
- Stream visualization

### Functions

| [`delete_store_item`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.delete_store_item)(store_name, key)         | Delete an item from a store.                       |
|---------------------------------------------------------------------------------------------|----------------------------------------------------|
| [`execute_dag`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.execute_dag)([dag_config, inputs])          | Execute a DAG from JSON configuration.             |
| [`get_dag_examples`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.get_dag_examples)()                         | Get example DAG configurations.                    |
| [`get_dag_schema`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.get_dag_schema)()                           | Get JSON Schema for DAG configuration.             |
| [`get_function_metadata`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.get_function_metadata)(function_name)       | Get metadata for a specific function.              |
| [`get_function_schema`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.get_function_schema)(function_name)         | Get JSON Schema for a function (for RJSF forms).   |
| [`get_multi_channel_info`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.get_multi_channel_info)([channel_ids])      | Get metadata for multiple channels.                |
| [`get_object_schema`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.get_object_schema)([obj, title])            | Get JSON Schema for an object.                     |
| [`get_stats`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.get_stats)()                                | Get statistics about the application state.        |
| [`get_store_item`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.get_store_item)(store_name, key)            | Get an item from a store.                          |
| [`get_stream_metadata`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.get_stream_metadata)(source_id)             | Get metadata for a specific stream.                |
| [`health`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.health)()                                   | Health check endpoint.                             |
| [`list_functions`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.list_functions)()                           | List all registered functions.                     |
| [`list_store_keys`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.list_store_keys)(store_name)                | List all keys in a specific store.                 |
| [`list_stores`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.list_stores)()                              | List all available stores.                         |
| [`list_streams`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.list_streams)()                             | List all registered streams.                       |
| [`put_store_item`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.put_store_item)(store_name, key[, value])   | Store an item in a store.                          |
| [`root`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.root)()                                     | Root endpoint with API information.                |
| [`slice_multi_channel`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.slice_multi_channel)([channel_ids, bt, tt]) | Get synchronized slices from multiple channels.    |
| [`slice_stream`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.slice_stream)(source_id[, bt, tt])          | Slice a stream by time range [bt:tt].              |
| [`startup_event`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.startup_event)()                            | Run initialization tasks on server startup.        |
| [`validate_dag`](_autosummary/app_meshed.api.main.html.md#app_meshed.api.main.validate_dag)([dag_config])                 | Validate a DAG configuration without executing it. |

### *async* app_meshed.api.main.delete_store_item(store_name, key)

Delete an item from a store.

* **Parameters:**
  * **store_name** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Name of the store
  * **key** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Key of the item to delete
* **Returns:**
  Confirmation message

### *async* app_meshed.api.main.execute_dag(dag_config=Body(PydanticUndefined), inputs=Body({}))

Execute a DAG from JSON configuration.

* **Parameters:**
  * **dag_config** ([`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)) – DAG configuration (nodes, edges, params)
  * **inputs** ([`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str), [`Any`](https://docs.python.org/3/library/typing.html#typing.Any)]) – Input values for execution
* **Returns:**
  Execution result

### *async* app_meshed.api.main.get_dag_examples()

Get example DAG configurations.

* **Returns:**
  List of example DAG configurations

### *async* app_meshed.api.main.get_dag_schema()

Get JSON Schema for DAG configuration.

* **Returns:**
  JSON Schema for DAG configuration

### *async* app_meshed.api.main.get_function_metadata(function_name)

Get metadata for a specific function.

* **Parameters:**
  **function_name** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Name of the function
* **Returns:**
  Function metadata including parameters, types, and documentation

### *async* app_meshed.api.main.get_function_schema(function_name)

Get JSON Schema for a function (for RJSF forms).

* **Parameters:**
  **function_name** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Name of the function
* **Returns:**
  JSON Schema for the function’s parameters

### *async* app_meshed.api.main.get_multi_channel_info(channel_ids=Body(PydanticUndefined))

Get metadata for multiple channels.

* **Parameters:**
  **channel_ids** ([`List`](https://docs.python.org/3/library/typing.html#typing.List)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str)]) – List of channel IDs
* **Returns:**
  Metadata for each channel

### *async* app_meshed.api.main.get_object_schema(obj=Body(PydanticUndefined), title=None)

Get JSON Schema for an object.

* **Parameters:**
  * **obj** ([`Any`](https://docs.python.org/3/library/typing.html#typing.Any)) – Object to generate schema for
  * **title** ([`Optional`](https://docs.python.org/3/library/typing.html#typing.Optional)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str)]) – Optional title for the schema
* **Returns:**
  JSON Schema for the object

### *async* app_meshed.api.main.get_stats()

Get statistics about the application state.

* **Returns:**
  Statistics about stores and functions

### *async* app_meshed.api.main.get_store_item(store_name, key)

Get an item from a store.

* **Parameters:**
  * **store_name** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Name of the store
  * **key** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Key of the item to retrieve
* **Returns:**
  The requested item

### *async* app_meshed.api.main.get_stream_metadata(source_id)

Get metadata for a specific stream.

* **Parameters:**
  **source_id** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Stream identifier
* **Returns:**
  Stream metadata

### *async* app_meshed.api.main.health()

Health check endpoint.

### *async* app_meshed.api.main.list_functions()

List all registered functions.

* **Returns:**
  List of function names and their metadata

### *async* app_meshed.api.main.list_store_keys(store_name)

List all keys in a specific store.

* **Parameters:**
  **store_name** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Name of the store (raw_data, functions, meshes, configs)
* **Returns:**
  List of keys in the store

### *async* app_meshed.api.main.list_stores()

List all available stores.

### *async* app_meshed.api.main.list_streams()

List all registered streams.

* **Returns:**
  List of stream IDs and their metadata

### *async* app_meshed.api.main.put_store_item(store_name, key, value=Body(PydanticUndefined))

Store an item in a store.

* **Parameters:**
  * **store_name** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Name of the store
  * **key** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Key to store the item under
  * **value** ([`Any`](https://docs.python.org/3/library/typing.html#typing.Any)) – Value to store
* **Returns:**
  Confirmation message

### *async* app_meshed.api.main.root()

Root endpoint with API information.

### *async* app_meshed.api.main.slice_multi_channel(channel_ids=Body(PydanticUndefined), bt=Body(0.0), tt=Body(10.0))

Get synchronized slices from multiple channels.

* **Parameters:**
  * **channel_ids** ([`List`](https://docs.python.org/3/library/typing.html#typing.List)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str)]) – List of stream/channel IDs
  * **bt** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Bottom time (start) in seconds
  * **tt** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Top time (end) in seconds
* **Returns:**
  Synchronized multi-channel data

### *async* app_meshed.api.main.slice_stream(source_id, bt=0.0, tt=None)

Slice a stream by time range [bt:tt].

* **Parameters:**
  * **source_id** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Stream identifier
  * **bt** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Bottom time (start) in seconds
  * **tt** ([`Optional`](https://docs.python.org/3/library/typing.html#typing.Optional)[[`float`](https://docs.python.org/3/builtins/functions.html#float)]) – Top time (end) in seconds (None = end of stream)
* **Returns:**
  Sliced stream data

### *async* app_meshed.api.main.startup_event()

Run initialization tasks on server startup.

### *async* app_meshed.api.main.validate_dag(dag_config=Body(PydanticUndefined))

Validate a DAG configuration without executing it.

* **Parameters:**
  **dag_config** ([`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)) – DAG configuration to validate
* **Returns:**
  Validation result


# _autosummary/app_meshed.api.startup.html.md

# app_meshed.api.startup

Startup initialization for app_meshed.

This module handles initialization tasks that run when the server starts:

- Registering example functions
- Setting up default stores
- Initializing sample data

### Functions

| [`initialize_sample_streams`](_autosummary/app_meshed.api.startup.html.md#app_meshed.api.startup.initialize_sample_streams)([data_path])   | Initialize sample stream sources for demonstration.    |
|-------------------------------------------------------------------------------------------|--------------------------------------------------------|
| [`register_example_functions`](_autosummary/app_meshed.api.startup.html.md#app_meshed.api.startup.register_example_functions)()             | Register all example functions in the global registry. |
| [`run_startup_initialization`](_autosummary/app_meshed.api.startup.html.md#app_meshed.api.startup.run_startup_initialization)([data_path])  | Run all startup initialization tasks.                  |

### app_meshed.api.startup.initialize_sample_streams(data_path='./data')

Initialize sample stream sources for demonstration.

* **Parameters:**
  **data_path** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Base path for data storage

### app_meshed.api.startup.register_example_functions()

Register all example functions in the global registry.

### app_meshed.api.startup.run_startup_initialization(data_path='./data')

Run all startup initialization tasks.

* **Parameters:**
  **data_path** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Base path for data storage


# _autosummary/app_meshed.cli.html.md

# app_meshed.cli

CLI for running the app_meshed server.

This module provides a command-line interface for starting the
app_meshed HTTP server.

### Functions

| [`main`](_autosummary/app_meshed.cli.html.md#app_meshed.cli.main)()                 | Main CLI entry point.         |
|-------------------------------------------------------------------------|-------------------------------|
| [`setup_logging`](_autosummary/app_meshed.cli.html.md#app_meshed.cli.setup_logging)([level]) | Set up logging configuration. |

### app_meshed.cli.main()

Main CLI entry point.

### app_meshed.cli.setup_logging(level='INFO')

Set up logging configuration.

* **Parameters:**
  **level** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Logging level (DEBUG, INFO, WARNING, ERROR, CRITICAL)


# _autosummary/app_meshed.models.html.md

# app_meshed.models


# _autosummary/app_meshed.services.html.md

# app_meshed.services

### Modules

| [`dag_service`](_autosummary/app_meshed.services.dag_service.html.md#module-app_meshed.services.dag_service)             | DAG service for meshed operations.                          |
|-----------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------|
| [`function_registry`](_autosummary/app_meshed.services.function_registry.html.md#module-app_meshed.services.function_registry) | Function registry with i2 signature introspection.          |
| [`schema_service`](_autosummary/app_meshed.services.schema_service.html.md#module-app_meshed.services.schema_service)       | Schema generation service using ju (JSON Schema utilities). |
| [`stream_service`](_autosummary/app_meshed.services.stream_service.html.md#module-app_meshed.services.stream_service)       | Stream service using creek for time-series data slicing.    |


# _autosummary/app_meshed.services.dag_service.html.md

# app_meshed.services.dag_service

DAG service for meshed operations.

This module provides:

- DAG serialization/deserialization (JSON <-> meshed.DAG)
- DAG construction from JSON configurations
- DAG execution

### Functions

| [`create_chained_dag_example`](_autosummary/app_meshed.services.dag_service.html.md#app_meshed.services.dag_service.create_chained_dag_example)()   | Create a chained DAG configuration example.   |
|---------------------------------------------------------------------------------|-----------------------------------------------|
| [`create_simple_dag_example`](_autosummary/app_meshed.services.dag_service.html.md#app_meshed.services.dag_service.create_simple_dag_example)()    | Create a simple DAG configuration example.    |

### Classes

| [`DAGService`](_autosummary/app_meshed.services.dag_service.html.md#app_meshed.services.dag_service.DAGService)(function_registry)   | Service for managing and executing meshed DAGs.   |
|----------------------------------------------------------------------------------|---------------------------------------------------|

### *class* app_meshed.services.dag_service.DAGService(function_registry)

Bases: [`object`](https://docs.python.org/3/builtins/functions.html#object)

Service for managing and executing meshed DAGs.

This service handles:

- Converting JSON configs to live DAG objects
- Executing DAGs with provided inputs
- Serializing DAG definitions

#### dag_to_json(dag)

Convert a DAG object to JSON configuration.

* **Parameters:**
  **dag** (`DAG`) – DAG object
* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)
* **Returns:**
  JSON-serializable dictionary

#### NOTE
This is a simplified serialization. Full serialization
would require introspecting the DAG structure.

#### execute_dag(dag, inputs)

Execute a DAG with given inputs.

* **Parameters:**
  * **dag** (`DAG`) – DAG to execute
  * **inputs** ([`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str), [`Any`](https://docs.python.org/3/library/typing.html#typing.Any)]) – Dictionary of input values
* **Return type:**
  [`Any`](https://docs.python.org/3/library/typing.html#typing.Any)
* **Returns:**
  DAG execution result

#### execute_from_config(dag_config, inputs)

Execute a DAG from JSON configuration.

* **Parameters:**
  * **dag_config** ([`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)) – DAG configuration
  * **inputs** ([`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str), [`Any`](https://docs.python.org/3/library/typing.html#typing.Any)]) – Input values for execution
* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str), [`Any`](https://docs.python.org/3/library/typing.html#typing.Any)]
* **Returns:**
  Dictionary with execution result and metadata

#### json_to_dag(dag_config)

Convert a JSON configuration to a meshed.DAG object.

* **Parameters:**
  **dag_config** ([`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)) – 

  Dictionary with DAG configuration
  {
  > ”name”: “my_dag”,
  > “nodes”: [
  > > {
  > > : “id”: “node1”,
  > >   “function”: “add”,
  > >   “output_name”: “sum”

  > ],
  > “edges”: [
  > > {
  > > : “source”: “node1”,
  > >   “target”: “node2”,
  > >   “sourceOutput”: “sum”,
  > >   “targetInput”: “a”

  > ],
  > “params”: {
  > > ”node1”: {“a”: 5, “b”: 3}

  > }

  }
* **Return type:**
  `DAG`
* **Returns:**
  Constructed DAG object
* **Raises:**
  [**ValueError**](https://docs.python.org/3/builtins/exceptions.html#ValueError) – If configuration is invalid

### app_meshed.services.dag_service.create_chained_dag_example()

Create a chained DAG configuration example.

This creates a DAG that:

1. Adds two numbers (a + b)
2. Multiplies the result by c

* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)
* **Returns:**
  Example DAG configuration

### app_meshed.services.dag_service.create_simple_dag_example()

Create a simple DAG configuration example.

* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)
* **Returns:**
  Example DAG configuration


# _autosummary/app_meshed.services.function_registry.html.md

# app_meshed.services.function_registry

Function registry with i2 signature introspection.

This module provides a registry for functions that will be used in DAG composition.
It uses i2 to ensure clean, inspectable signatures and provides metadata about
each function’s parameters, types, and documentation.

### Functions

| [`get_global_registry`](_autosummary/app_meshed.services.function_registry.html.md#app_meshed.services.function_registry.get_global_registry)()                         | Get the global function registry instance.   |
|------------------------------------------------------------------------------------------------|----------------------------------------------|
| [`register_function`](_autosummary/app_meshed.services.function_registry.html.md#app_meshed.services.function_registry.register_function)(name, func, \*[, override]) | Register a function in the global registry.  |

### Classes

| [`FunctionMetadata`](_autosummary/app_meshed.services.function_registry.html.md#app_meshed.services.function_registry.FunctionMetadata)(name, doc, parameters, ...)    | Metadata about a registered function.                   |
|--------------------------------------------------------------------------------------------------|---------------------------------------------------------|
| [`FunctionRegistry`](_autosummary/app_meshed.services.function_registry.html.md#app_meshed.services.function_registry.FunctionRegistry)()                              | Registry for functions with i2 signature introspection. |
| [`ParameterInfo`](_autosummary/app_meshed.services.function_registry.html.md#app_meshed.services.function_registry.ParameterInfo)(name, annotation[, default, ...]) | Information about a function parameter.                 |

### *class* app_meshed.services.function_registry.FunctionMetadata(name, doc, parameters, return_annotation, module=None)

Bases: [`object`](https://docs.python.org/3/builtins/functions.html#object)

Metadata about a registered function.

#### to_dict()

Convert to dictionary for JSON serialization.

* **Return type:**
  [`dict`](https://docs.python.org/3/builtins/stdtypes.html#dict)

### *class* app_meshed.services.function_registry.FunctionRegistry

Bases: [`object`](https://docs.python.org/3/builtins/functions.html#object)

Registry for functions with i2 signature introspection.

This registry maintains a collection of functions that can be used
in DAG composition. It uses i2.Sig to extract and normalize function
signatures, making them inspectable and usable for form generation.

### Example

```pycon
>>> registry = FunctionRegistry()
>>> def add(a: int, b: int) -> int:
...     return a + b
>>> registry.register("add", add)
>>> metadata = registry.get_metadata("add")
>>> [p.name for p in metadata.parameters]
['a', 'b']
```

#### get_all_metadata()

Get metadata for all registered functions.

* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str), [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)]
* **Returns:**
  Dictionary mapping function names to metadata dicts

#### get_function(name)

Get a registered function by name.

* **Parameters:**
  **name** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Function name
* **Return type:**
  [`Callable`](https://docs.python.org/3/library/typing.html#typing.Callable)
* **Returns:**
  The registered function
* **Raises:**
  [**KeyError**](https://docs.python.org/3/builtins/exceptions.html#KeyError) – If function not found

#### get_metadata(name)

Get metadata for a registered function.

* **Parameters:**
  **name** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Function name
* **Return type:**
  [`FunctionMetadata`](_autosummary/app_meshed.services.function_registry.html.md#app_meshed.services.function_registry.FunctionMetadata)
* **Returns:**
  FunctionMetadata for the function
* **Raises:**
  [**KeyError**](https://docs.python.org/3/builtins/exceptions.html#KeyError) – If function not found

#### list_functions()

List all registered function names.

* **Return type:**
  [`List`](https://docs.python.org/3/library/typing.html#typing.List)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str)]
* **Returns:**
  List of function names

#### register(name, func, `*`, override=False)

Register a function in the registry.

* **Parameters:**
  * **name** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Name to register the function under
  * **func** ([`Callable`](https://docs.python.org/3/library/typing.html#typing.Callable)) – The callable to register
  * **override** ([`bool`](https://docs.python.org/3/builtins/functions.html#bool)) – If True, allow overriding existing registrations
* **Raises:**
  [**ValueError**](https://docs.python.org/3/builtins/exceptions.html#ValueError) – If function already registered and override=False
* **Return type:**
  [`None`](https://docs.python.org/3/builtins/constants.html#None)

#### unregister(name)

Remove a function from the registry.

* **Parameters:**
  **name** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Function name to remove
* **Raises:**
  [**KeyError**](https://docs.python.org/3/builtins/exceptions.html#KeyError) – If function not found
* **Return type:**
  [`None`](https://docs.python.org/3/builtins/constants.html#None)

### *class* app_meshed.services.function_registry.ParameterInfo(name, annotation, default=None, has_default=False, kind='POSITIONAL_OR_KEYWORD')

Bases: [`object`](https://docs.python.org/3/builtins/functions.html#object)

Information about a function parameter.

#### to_dict()

Convert to dictionary for JSON serialization.

* **Return type:**
  [`dict`](https://docs.python.org/3/builtins/stdtypes.html#dict)

### app_meshed.services.function_registry.get_global_registry()

Get the global function registry instance.

* **Return type:**
  [`FunctionRegistry`](_autosummary/app_meshed.services.function_registry.html.md#app_meshed.services.function_registry.FunctionRegistry)
* **Returns:**
  The global FunctionRegistry

### app_meshed.services.function_registry.register_function(name, func, `*`, override=False)

Register a function in the global registry.

* **Parameters:**
  * **name** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Name to register the function under
  * **func** ([`Callable`](https://docs.python.org/3/library/typing.html#typing.Callable)) – The callable to register
  * **override** ([`bool`](https://docs.python.org/3/builtins/functions.html#bool)) – If True, allow overriding existing registrations
* **Return type:**
  [`None`](https://docs.python.org/3/builtins/constants.html#None)


# _autosummary/app_meshed.services.schema_service.html.md

# app_meshed.services.schema_service

Schema generation service using ju (JSON Schema utilities).

This module provides schema generation from:

- Function signatures (via i2 + ju)
- Python objects
- Custom types

Schemas are used to generate forms in the frontend (RJSF).

### Functions

| [`func_to_schema`](_autosummary/app_meshed.services.schema_service.html.md#app_meshed.services.schema_service.func_to_schema)(func[, title])   | Generate JSON Schema from a function.      |
|----------------------------------------------------------------------------------|--------------------------------------------|
| [`get_dag_config_schema`](_autosummary/app_meshed.services.schema_service.html.md#app_meshed.services.schema_service.get_dag_config_schema)()         | Get the JSON Schema for DAG configuration. |
| [`object_to_schema`](_autosummary/app_meshed.services.schema_service.html.md#app_meshed.services.schema_service.object_to_schema)(obj[, title])  | Generate JSON Schema from an object.       |

### Classes

| [`SchemaGenerator`](_autosummary/app_meshed.services.schema_service.html.md#app_meshed.services.schema_service.SchemaGenerator)()   | Generate JSON Schemas from various sources.   |
|----------------------------------------------------------------------|-----------------------------------------------|

### *class* app_meshed.services.schema_service.SchemaGenerator

Bases: [`object`](https://docs.python.org/3/builtins/functions.html#object)

Generate JSON Schemas from various sources.

This class uses ju and i2 to convert Python types, function signatures,
and objects into JSON Schema format suitable for RJSF form generation.

#### dag_config_schema()

Generate schema for DAG configuration.

* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)
* **Returns:**
  JSON Schema for DAG configuration

#### function_to_schema(func, title=None)

Generate JSON Schema from a function signature.

* **Parameters:**
  * **func** ([`Callable`](https://docs.python.org/3/library/typing.html#typing.Callable)) – Function to generate schema for
  * **title** ([`Optional`](https://docs.python.org/3/library/typing.html#typing.Optional)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str)]) – Optional title for the schema
* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)
* **Returns:**
  JSON Schema dict suitable for RJSF

#### *static* get_default_value(param)

Extract default value from parameter.

* **Parameters:**
  **param** ([`Parameter`](https://docs.python.org/3/library/inspect.html#inspect.Parameter)) – Function parameter
* **Return type:**
  [`Optional`](https://docs.python.org/3/library/typing.html#typing.Optional)[[`Any`](https://docs.python.org/3/library/typing.html#typing.Any)]
* **Returns:**
  Default value or None

#### object_to_schema(obj, title=None)

Generate JSON Schema from a Python object.

* **Parameters:**
  * **obj** ([`Any`](https://docs.python.org/3/library/typing.html#typing.Any)) – Object to generate schema for
  * **title** ([`Optional`](https://docs.python.org/3/library/typing.html#typing.Optional)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str)]) – Optional title for the schema
* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)
* **Returns:**
  JSON Schema dict

#### *static* python_type_to_json_type(py_type)

Convert Python type to JSON Schema type.

* **Parameters:**
  **py_type** ([`Any`](https://docs.python.org/3/library/typing.html#typing.Any)) – Python type annotation
* **Return type:**
  [`str`](https://docs.python.org/3/builtins/stdtypes.html#str)
* **Returns:**
  JSON Schema type string

### app_meshed.services.schema_service.func_to_schema(func, title=None)

Generate JSON Schema from a function.

* **Parameters:**
  * **func** ([`Callable`](https://docs.python.org/3/library/typing.html#typing.Callable)) – Function to generate schema for
  * **title** ([`Optional`](https://docs.python.org/3/library/typing.html#typing.Optional)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str)]) – Optional title
* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)
* **Returns:**
  JSON Schema dict

### app_meshed.services.schema_service.get_dag_config_schema()

Get the JSON Schema for DAG configuration.

* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)
* **Returns:**
  JSON Schema dict

### app_meshed.services.schema_service.object_to_schema(obj, title=None)

Generate JSON Schema from an object.

* **Parameters:**
  * **obj** ([`Any`](https://docs.python.org/3/library/typing.html#typing.Any)) – Object to generate schema for
  * **title** ([`Optional`](https://docs.python.org/3/library/typing.html#typing.Optional)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str)]) – Optional title
* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)
* **Returns:**
  JSON Schema dict


# _autosummary/app_meshed.services.stream_service.html.md

# app_meshed.services.stream_service

Stream service using creek for time-series data slicing.

This module provides:

- Stream abstraction with [bt:tt] (bottom-time:top-time) slicing
- Multi-channel stream synchronization
- Time-series data access

### Functions

| [`get_stream_registry`](_autosummary/app_meshed.services.stream_service.html.md#app_meshed.services.stream_service.get_stream_registry)()   | Get the global stream registry.   |
|--------------------------------------------------------------------------|-----------------------------------|

### Classes

| [`FileStreamSource`](_autosummary/app_meshed.services.stream_service.html.md#app_meshed.services.stream_service.FileStreamSource)(source_id, file_path[, ...])   | Stream source backed by a file.                |
|--------------------------------------------------------------------------------------------------|------------------------------------------------|
| [`MultiChannelView`](_autosummary/app_meshed.services.stream_service.html.md#app_meshed.services.stream_service.MultiChannelView)(registry)                      | Synchronized view of multiple stream channels. |
| [`StreamRegistry`](_autosummary/app_meshed.services.stream_service.html.md#app_meshed.services.stream_service.StreamRegistry)()                                | Registry for managing multiple stream sources. |
| [`StreamSource`](_autosummary/app_meshed.services.stream_service.html.md#app_meshed.services.stream_service.StreamSource)(source_id[, sample_rate])          | Base class for stream sources.                 |

### *class* app_meshed.services.stream_service.FileStreamSource(source_id, file_path, sample_rate=1.0)

Bases: [`StreamSource`](_autosummary/app_meshed.services.stream_service.html.md#app_meshed.services.stream_service.StreamSource)

Stream source backed by a file.

Supports various file formats for time-series data.

#### get_metadata()

Get metadata including file info.

* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str), [`Any`](https://docs.python.org/3/library/typing.html#typing.Any)]
* **Returns:**
  Stream metadata

### *class* app_meshed.services.stream_service.MultiChannelView(registry)

Bases: [`object`](https://docs.python.org/3/builtins/functions.html#object)

Synchronized view of multiple stream channels.

This implements the “Slabs” concept for multi-channel data.

#### get_channel_info(channel_ids)

Get metadata for multiple channels.

* **Parameters:**
  **channel_ids** ([`List`](https://docs.python.org/3/library/typing.html#typing.List)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str)]) – List of channel IDs
* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str), [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)]
* **Returns:**
  Dictionary mapping channel IDs to metadata

#### get_synchronized_slice(channel_ids, bt, tt)

Get synchronized data from multiple channels.

* **Parameters:**
  * **channel_ids** ([`List`](https://docs.python.org/3/library/typing.html#typing.List)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str)]) – List of stream/channel IDs
  * **bt** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Bottom time (start) in seconds
  * **tt** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Top time (end) in seconds
* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str), [`Any`](https://docs.python.org/3/library/typing.html#typing.Any)]
* **Returns:**
  Dictionary with synchronized multi-channel data

### *class* app_meshed.services.stream_service.StreamRegistry

Bases: [`object`](https://docs.python.org/3/builtins/functions.html#object)

Registry for managing multiple stream sources.

#### get(source_id)

Get a stream by ID.

* **Parameters:**
  **source_id** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Stream identifier
* **Return type:**
  [`StreamSource`](_autosummary/app_meshed.services.stream_service.html.md#app_meshed.services.stream_service.StreamSource)
* **Returns:**
  StreamSource object
* **Raises:**
  [**KeyError**](https://docs.python.org/3/builtins/exceptions.html#KeyError) – If stream not found

#### get_all_metadata()

Get metadata for all streams.

* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str), [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)]
* **Returns:**
  Dictionary mapping stream IDs to metadata

#### list_streams()

List all registered stream IDs.

* **Return type:**
  [`List`](https://docs.python.org/3/library/typing.html#typing.List)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str)]
* **Returns:**
  List of stream IDs

#### register(stream)

Register a stream source.

* **Parameters:**
  **stream** ([`StreamSource`](_autosummary/app_meshed.services.stream_service.html.md#app_meshed.services.stream_service.StreamSource)) – Stream source to register
* **Return type:**
  [`None`](https://docs.python.org/3/builtins/constants.html#None)

#### slice_stream(source_id, bt, tt)

Slice a stream by time range.

* **Parameters:**
  * **source_id** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Stream identifier
  * **bt** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Bottom time (start) in seconds
  * **tt** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Top time (end) in seconds
* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str), [`Any`](https://docs.python.org/3/library/typing.html#typing.Any)]
* **Returns:**
  Dictionary with sliced data and metadata

### *class* app_meshed.services.stream_service.StreamSource(source_id, sample_rate=1.0)

Bases: [`object`](https://docs.python.org/3/builtins/functions.html#object)

Base class for stream sources.

Provides a uniform interface for accessing time-series data
with [bt:tt] slicing support.

#### get_metadata()

Get metadata about this stream.

* **Return type:**
  [`Dict`](https://docs.python.org/3/library/typing.html#typing.Dict)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str), [`Any`](https://docs.python.org/3/library/typing.html#typing.Any)]
* **Returns:**
  Dictionary with stream metadata

### app_meshed.services.stream_service.get_stream_registry()

Get the global stream registry.

* **Return type:**
  [`StreamRegistry`](_autosummary/app_meshed.services.stream_service.html.md#app_meshed.services.stream_service.StreamRegistry)
* **Returns:**
  Global StreamRegistry instance


# _autosummary/app_meshed.stores.html.md

# app_meshed.stores

### Modules

| [`root_store`](_autosummary/app_meshed.stores.root_store.html.md#module-app_meshed.stores.root_store)   | Unified store interface using dol for source-keyed data access.   |
|---------------------------------------------------------------------------------------------------|-------------------------------------------------------------------|


# _autosummary/app_meshed.stores.root_store.html.md

# app_meshed.stores.root_store

Unified store interface using dol for source-keyed data access.

This module implements the Root Store pattern, providing a fanout interface
to different data sources:

- raw_data: Binary blobs (audio, sensor data, etc.)
- functions: Callable functions available for DAG composition
- meshes: Saved DAG configurations (JSON)
- configs: Application configurations

### Functions

| [`create_default_root_store`](_autosummary/app_meshed.stores.root_store.html.md#app_meshed.stores.root_store.create_default_root_store)([base_path])   | Factory function to create a default root store.   |
|-------------------------------------------------------------------------------------------|----------------------------------------------------|

### Classes

| [`RootStore`](_autosummary/app_meshed.stores.root_store.html.md#app_meshed.stores.root_store.RootStore)([base_path])   | Root store that provides access to all sub-stores.   |
|---------------------------------------------------------------------------|------------------------------------------------------|

### *class* app_meshed.stores.root_store.RootStore(base_path='./data')

Bases: [`object`](https://docs.python.org/3/builtins/functions.html#object)

Root store that provides access to all sub-stores.

This implements a fanout pattern where different data types are accessed
through dedicated sub-stores, all unified under a single interface.

### Example

```pycon
>>> import tempfile
>>> root = RootStore(base_path=tempfile.mkdtemp())
>>> [hasattr(root, name) for name in ("raw_data", "functions", "meshes")]
[True, True, True]
```

#### get_store(store_name)

Get a specific sub-store by name.

* **Parameters:**
  **store_name** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Name of the store (raw_data, functions, meshes, configs)
* **Return type:**
  [`Mapping`](https://docs.python.org/3/library/typing.html#typing.Mapping)
* **Returns:**
  The requested store
* **Raises:**
  [**ValueError**](https://docs.python.org/3/builtins/exceptions.html#ValueError) – If store_name is not valid

#### list_all_keys()

List all keys across all sub-stores.

* **Return type:**
  [`dict`](https://docs.python.org/3/builtins/stdtypes.html#dict)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str), [`list`](https://docs.python.org/3/builtins/stdtypes.html#list)[[`str`](https://docs.python.org/3/builtins/stdtypes.html#str)]]
* **Returns:**
  Dictionary mapping store names to lists of keys

### app_meshed.stores.root_store.create_default_root_store(base_path='./data')

Factory function to create a default root store.

* **Parameters:**
  **base_path** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Base directory for storing data
* **Return type:**
  [`RootStore`](_autosummary/app_meshed.stores.root_store.html.md#app_meshed.stores.root_store.RootStore)
* **Returns:**
  Configured RootStore instance


# _autosummary/app_meshed.utils.html.md

# app_meshed.utils

### Modules

| [`example_functions`](_autosummary/app_meshed.utils.example_functions.html.md#module-app_meshed.utils.example_functions)   | Example functions for DAG composition.   |
|----------------------------------------------------------------------------------------------------------------|------------------------------------------|


# _autosummary/app_meshed.utils.example_functions.html.md

# app_meshed.utils.example_functions

Example functions for DAG composition.

These functions are automatically registered on startup and can be used
to build DAGs in the Mesh Maker UI.

### Functions

| [`absolute_value`](_autosummary/app_meshed.utils.example_functions.html.md#app_meshed.utils.example_functions.absolute_value)(x)              | Get the absolute value of x.                |
|---------------------------------------------------------------------------------|---------------------------------------------|
| [`add`](_autosummary/app_meshed.utils.example_functions.html.md#app_meshed.utils.example_functions.add)(a, b)                      | Add two numbers.                            |
| [`concatenate`](_autosummary/app_meshed.utils.example_functions.html.md#app_meshed.utils.example_functions.concatenate)(a, b[, separator]) | Concatenate two strings with a separator.   |
| [`divide`](_autosummary/app_meshed.utils.example_functions.html.md#app_meshed.utils.example_functions.divide)(a, b)                   | Divide a by b.                              |
| [`list_average`](_autosummary/app_meshed.utils.example_functions.html.md#app_meshed.utils.example_functions.list_average)(numbers)          | Calculate the average of numbers in a list. |
| [`list_sum`](_autosummary/app_meshed.utils.example_functions.html.md#app_meshed.utils.example_functions.list_sum)(numbers)              | Sum all numbers in a list.                  |
| [`multiply`](_autosummary/app_meshed.utils.example_functions.html.md#app_meshed.utils.example_functions.multiply)(a, b)                 | Multiply two numbers.                       |
| [`power`](_autosummary/app_meshed.utils.example_functions.html.md#app_meshed.utils.example_functions.power)(base[, exponent])        | Raise base to the power of exponent.        |
| [`string_length`](_autosummary/app_meshed.utils.example_functions.html.md#app_meshed.utils.example_functions.string_length)(text)            | Get the length of a string.                 |
| [`subtract`](_autosummary/app_meshed.utils.example_functions.html.md#app_meshed.utils.example_functions.subtract)(a, b)                 | Subtract b from a.                          |
| [`to_lowercase`](_autosummary/app_meshed.utils.example_functions.html.md#app_meshed.utils.example_functions.to_lowercase)(text)             | Convert text to lowercase.                  |
| [`to_uppercase`](_autosummary/app_meshed.utils.example_functions.html.md#app_meshed.utils.example_functions.to_uppercase)(text)             | Convert text to uppercase.                  |

### app_meshed.utils.example_functions.absolute_value(x)

Get the absolute value of x.

* **Parameters:**
  **x** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Input number
* **Return type:**
  [`float`](https://docs.python.org/3/builtins/functions.html#float)
* **Returns:**
  Absolute value of x

### app_meshed.utils.example_functions.add(a, b)

Add two numbers.

* **Parameters:**
  * **a** ([`int`](https://docs.python.org/3/builtins/functions.html#int)) – First number
  * **b** ([`int`](https://docs.python.org/3/builtins/functions.html#int)) – Second number
* **Return type:**
  [`int`](https://docs.python.org/3/builtins/functions.html#int)
* **Returns:**
  Sum of a and b

### app_meshed.utils.example_functions.concatenate(a, b, separator=' ')

Concatenate two strings with a separator.

* **Parameters:**
  * **a** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – First string
  * **b** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Second string
  * **separator** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Separator to use (default: space)
* **Return type:**
  [`str`](https://docs.python.org/3/builtins/stdtypes.html#str)
* **Returns:**
  Concatenated string

### app_meshed.utils.example_functions.divide(a, b)

Divide a by b.

* **Parameters:**
  * **a** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Numerator
  * **b** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Denominator
* **Return type:**
  [`float`](https://docs.python.org/3/builtins/functions.html#float)
* **Returns:**
  Quotient (a / b)
* **Raises:**
  [**ZeroDivisionError**](https://docs.python.org/3/builtins/exceptions.html#ZeroDivisionError) – If b is zero

### app_meshed.utils.example_functions.list_average(numbers)

Calculate the average of numbers in a list.

* **Parameters:**
  **numbers** ([`list`](https://docs.python.org/3/builtins/stdtypes.html#list)) – List of numbers
* **Return type:**
  [`float`](https://docs.python.org/3/builtins/functions.html#float)
* **Returns:**
  Average value
* **Raises:**
  [**ValueError**](https://docs.python.org/3/builtins/exceptions.html#ValueError) – If list is empty

### app_meshed.utils.example_functions.list_sum(numbers)

Sum all numbers in a list.

* **Parameters:**
  **numbers** ([`list`](https://docs.python.org/3/builtins/stdtypes.html#list)) – List of numbers
* **Return type:**
  [`float`](https://docs.python.org/3/builtins/functions.html#float)
* **Returns:**
  Sum of all numbers

### app_meshed.utils.example_functions.multiply(a, b)

Multiply two numbers.

* **Parameters:**
  * **a** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – First number
  * **b** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Second number
* **Return type:**
  [`float`](https://docs.python.org/3/builtins/functions.html#float)
* **Returns:**
  Product of a and b

### app_meshed.utils.example_functions.power(base, exponent=2.0)

Raise base to the power of exponent.

* **Parameters:**
  * **base** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Base number
  * **exponent** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Exponent (default: 2.0)
* **Return type:**
  [`float`](https://docs.python.org/3/builtins/functions.html#float)
* **Returns:**
  base \*\* exponent

### app_meshed.utils.example_functions.string_length(text)

Get the length of a string.

* **Parameters:**
  **text** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Input string
* **Return type:**
  [`int`](https://docs.python.org/3/builtins/functions.html#int)
* **Returns:**
  Length of the string

### app_meshed.utils.example_functions.subtract(a, b)

Subtract b from a.

* **Parameters:**
  * **a** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – First number
  * **b** ([`float`](https://docs.python.org/3/builtins/functions.html#float)) – Number to subtract
* **Return type:**
  [`float`](https://docs.python.org/3/builtins/functions.html#float)
* **Returns:**
  Difference (a - b)

### app_meshed.utils.example_functions.to_lowercase(text)

Convert text to lowercase.

* **Parameters:**
  **text** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Input string
* **Return type:**
  [`str`](https://docs.python.org/3/builtins/stdtypes.html#str)
* **Returns:**
  Lowercase version of text

### app_meshed.utils.example_functions.to_uppercase(text)

Convert text to uppercase.

* **Parameters:**
  **text** ([`str`](https://docs.python.org/3/builtins/stdtypes.html#str)) – Input string
* **Return type:**
  [`str`](https://docs.python.org/3/builtins/stdtypes.html#str)
* **Returns:**
  Uppercase version of text


# about-this-build.html.md

# About this build

This documentation was built on **2026-12-24 03:07 UTC** from commit 8b0e0c8 on branch master, for **app_meshed 0.0.4** (from pyproject.toml).

#### NOTE
Nothing suggests a mismatch: the tree was clean at the commit above, and the documented version is the one on PyPI.

## Source

|                     |                                          |
|---------------------|------------------------------------------|
| Commit              | 8b0e0c85ca244fa4a29e7861097de9b1bc825fa9 |
| Branch              | master                                   |
| Tags at this commit | 0.0.4                                    |
| Working tree        | clean                                    |
| Remote              | https://github.com/i2mint/app_meshed     |

## Continuous integration

|              |                                                                               |
|--------------|-------------------------------------------------------------------------------|
| Repository   | i2mint/app_meshed                                                             |
| Run          | 51497259278                                                                   |
| Ref          | refs/heads/master                                                             |
| Event commit | 00c9f3f6ac56759b10cba2f481a18a6b432916ba (in the history of the built commit) |

## Tools

|          |         |
|----------|---------|
| epythet  | 0.2.32  |
| Sphinx   | 9.1.1   |
| docutils | 0.22.4  |
| Python   | 3.12.16 |

## Configuration as resolved

|               |                           |
|---------------|---------------------------|
| theme         | auto (Sphinx theme furo)  |
| accent        | #92361f                   |
| api_generator | autosummary               |
| ignore        | tests/, scrap/, examples/ |
| agent_outputs | true                      |
| aggregates    | md                        |
| ai_artifacts  | true                      |

## Package on PyPI

Latest release: 0.0.4, the same as the documented version.

## Reproduce

```bash
git clone https://github.com/i2mint/app_meshed && cd app_meshed
git checkout 8b0e0c85ca244fa4a29e7861097de9b1bc825fa9
pip install "epythet==0.2.32"
epythet quickstart . --ignore tests/ scrap/ examples/
```

The same data, for machines: build_info.json (schema version 1).


