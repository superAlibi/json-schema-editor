export interface Translation {
  collapse: string;
  expand: string;

  fieldDescriptionPlaceholder: string;
  fieldDelete: string;
  fieldDescription: string;
  fieldDescriptionTooltip: string;
  fieldNameLabel: string;
  fieldNamePlaceholder: string;
  fieldNameTooltip: string;
  fieldNameDuplicateError: string;
  fieldRequiredLabel: string;
  fieldType: string;
  fieldTypeExample: string;
  fieldTypeTooltipString: string;
  fieldTypeTooltipNumber: string;
  fieldTypeTooltipInteger: string;
  fieldTypeTooltipBoolean: string;
  fieldTypeTooltipObject: string;
  fieldTypeTooltipArray: string;
  fieldTypeTooltipOneOf: string;
  fieldAddNewButton: string;
  fieldAddNewBadge: string;
  fieldAddNewCancel: string;
  fieldAddNewConfirm: string;
  fieldAddNewDescription: string;
  fieldAddNewLabel: string;

  fieldTypeTextLabel: string;
  fieldTypeTextDescription: string;
  fieldTypeNumberLabel: string;
  fieldTypeNumberDescription: string;
  fieldTypeIntegerLabel: string;
  fieldTypeIntegerDescription: string;
  fieldTypeBooleanLabel: string;
  fieldTypeBooleanDescription: string;
  fieldTypeObjectLabel: string;
  fieldTypeObjectDescription: string;
  fieldTypeArrayLabel: string;
  fieldTypeArrayDescription: string;
  fieldTypeOneOfLabel: string;
  fieldTypeOneOfDescription: string;

  propertyDescriptionPlaceholder: string;
  propertyDescriptionButton: string;
  propertyRequired: string;
  propertyOptional: string;
  propertyDelete: string;

  schemaEditorTitle: string;
  schemaEditorToggleFullscreen: string;
  schemaEditorEditModeVisual: string;
  schemaEditorEditModeJson: string;
  schemaEditorLoading: string;

  arrayNoConstraint: string;
  arrayMinimumLabel: string;
  arrayMinimumPlaceholder: string;
  arrayMaximumLabel: string;
  arrayMaximumPlaceholder: string;
  arrayForceUniqueItemsLabel: string;
  arrayItemTypeLabel: string;
  arrayValidationErrorMinMax: string;
  arrayValidationErrorContainsMinMax: string;

  booleanNoConstraint: string;
  booleanAllowedValuesLabel: string;
  booleanAllowFalseLabel: string;
  booleanAllowTrueLabel: string;
  booleanNeitherWarning: string;

  oneOfValueTypeLabel: string;
  oneOfValueTypeString: string;
  oneOfValueTypeNumber: string;
  oneOfValueTypeInteger: string;
  oneOfValueTypeMixed: string;
  oneOfAllowedValuesLabel: string;
  oneOfAllowedValuesNone: string;
  oneOfAllowedValuesAddPlaceholder: string;
  oneOfAllowedValuesAddLabel: string;
  oneOfNoConstraint: string;
  oneOfOptionTitleLabel: string;
  oneOfOptionTitlePlaceholder: string;
  oneOfOptionValuePlaceholder: string;

  numberNoConstraint: string;
  numberMinimumLabel: string;
  numberMinimumPlaceholder: string;
  numberMaximumLabel: string;
  numberMaximumPlaceholder: string;
  numberExclusiveMinimumLabel: string;
  numberExclusiveMinimumPlaceholder: string;
  numberExclusiveMaximumLabel: string;
  numberExclusiveMaximumPlaceholder: string;
  numberMultipleOfLabel: string;
  numberMultipleOfPlaceholder: string;
  numberAllowedValuesOneOfLabel: string;
  numberAllowedValuesOneOfNone: string;
  numberAllowedValuesOneOfAddLabel: string;
  numberAllowedValuesOneOfAddPlaceholder: string;
  numberValidationErrorMinMax: string;
  numberValidationErrorBothExclusiveAndInclusiveMin: string;
  numberValidationErrorBothExclusiveAndInclusiveMax: string;
  numberValidationErrorOneOfOutOfRange: string;

  objectPropertiesNone: string;
  objectValidationErrorMinMax: string;

  additionalPropertiesAllow: string;
  additionalPropertiesForbid: string;
  additionalPropertiesTooltip: string;

  stringNoConstraint: string;
  stringMinimumLengthLabel: string;
  stringMinimumLengthPlaceholder: string;
  stringMaximumLengthLabel: string;
  stringMaximumLengthPlaceholder: string;
  stringPatternLabel: string;
  stringPatternPlaceholder: string;
  stringFormatLabel: string;
  stringFormatNone: string;
  stringFormatDateTime: string;
  stringFormatDate: string;
  stringFormatTime: string;
  stringFormatEmail: string;
  stringFormatUri: string;
  stringFormatUuid: string;
  stringFormatHostname: string;
  stringFormatIpv4: string;
  stringFormatIpv6: string;
  stringAllowedValuesOneOfLabel: string;
  stringAllowedValuesOneOfNone: string;
  stringAllowedValuesOneOfAddPlaceholder: string;
  stringAllowedValuesOneOfAddLabel: string;
  stringFormatSelectPlaceholder: string;
  stringValidationErrorLengthRange: string;

  schemaTypeArray: string;
  schemaTypeBoolean: string;
  schemaTypeInteger: string;
  schemaTypeNumber: string;
  schemaTypeObject: string;
  schemaTypeString: string;
  schemaTypeNull: string;
  schemaTypeOneOf: string;

  inferrerTitle: string;
  inferrerDescription: string;
  inferrerCancel: string;
  inferrerGenerate: string;
  inferrerErrorInvalidJson: string;

  validatorTitle: string;
  validatorDescription: string;
  validatorCurrentSchema: string;
  validatorContent: string;
  validatorValid: string;
  validatorErrorInvalidSyntax: string;
  validatorErrorSchemaValidation: string;
  validatorErrorCount: string;
  validatorErrorPathRoot: string;
  validatorErrorLocationLineAndColumn: string;
  validatorErrorLocationLineOnly: string;

  visualizerDownloadTitle: string;
  visualizerDownloadFileName: string;
  visualizerSource: string;
  visualizerInvalidJson: string;

  visualEditorNoFieldsHint1: string;
  visualEditorNoFieldsHint2: string;

  typeValidationErrorNegativeLength: string;
  typeValidationErrorIntValue: string;
  typeValidationErrorPositive: string;
}
