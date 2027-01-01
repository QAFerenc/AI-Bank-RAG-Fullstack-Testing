# Local embeddings

The bundled table is a per-token int8 conversion of [MinishLab potion-base-8M](https://huggingface.co/minishlab/potion-base-8M/tree/bf8b056651a2c21b8d2565580b8569da283cab23), distributed under the [MIT license](LICENSE). The same file is used by Python and TypeScript. Run `python backend/model/build.py` to reproduce it from the pinned upstream revision. The application does not contact Hugging Face.

The encoder uses the original WordPiece vocabulary, a small English stop list, mean pooling and L2 normalization. Input preprocessing and quantization differ from the upstream float model. The table stores token vectors, not banking answers. The application embeds current document lines locally at index creation.
